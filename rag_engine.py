import os
import chromadb
from dotenv import load_dotenv
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from ollama import Client

load_dotenv('keys.env')


class RAGEngine:
    def __init__(self, collection_name="pdf_documents"):
        # Initialize Ollama Client
        self.ollama_client = Client(
            host=os.getenv("OLLAMA_HOST", "https://ollama.com"),
            headers={"Authorization": f"Bearer {os.getenv('OLLAMA_API_KEY', '')}"}
        )

        # Initialize Persistent ChromaDB
        self.chroma_client = chromadb.PersistentClient(path="./chroma_db")
        self.collection = self.chroma_client.get_or_create_collection(name=collection_name)

        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=200,
            separators=["\n\n", "\n", " ", ""]
        )

    def process_and_store_pdf(self, file_path: str):
        """Loads PDF, splits into chunks, and upserts to ChromaDB."""
        loader = PyPDFLoader(file_path)
        documents = loader.load()
        chunks = self.text_splitter.split_documents(documents)

        documents_text = [chunk.page_content for chunk in chunks]
        metadatas = [chunk.metadata for chunk in chunks]
        ids = [f"{os.path.basename(file_path)}_p{chunk.metadata.get('page', 0)}_c{i}" for i, chunk in enumerate(chunks)]

        self.collection.upsert(
            documents=documents_text,
            metadatas=metadatas,
            ids=ids
        )
        return len(chunks)

    def query_pdf(self, query: str, n_results: int = 3) -> str:
        """Retrieves relevant context and queries Ollama model."""
        results = self.collection.query(
            query_texts=[query],
            n_results=n_results
        )

        if not results["documents"] or not results["documents"][0]:
            return "No relevant context found in the uploaded documents."

        # Flatten retrieved context chunks
        context_str = "\n\n---\n\n".join(results["documents"][0])

        system_prompt = (
            "You are a helpful AI assistant. Answer the user's question strictly using "
            "only the provided context. If the answer cannot be derived from the context, "
            "state clearly that the information is not available in the document."
        )

        user_prompt = f"Context:\n{context_str}\n\nQuestion: {query}"

        # Messages order: system prompt FIRST, then user message
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ]

        response = self.ollama_client.chat(
            model="gpt-oss:120b",
            messages=messages,
            stream=False
        )

        return response.message.content