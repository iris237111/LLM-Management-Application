# LLM Management Application

A visual workspace for organizing language model experiments. Create projects, connect nodes on a React Flow canvas, configure generation settings and send prompts to models. The Flask API stores projects, folders and flow definitions in PostgreSQL.

| Component | Technology |
| --- | --- |
| [Workspace](frontend/src/app/models) | Next.js, React Flow, TypeScript, Tailwind CSS |
| [Backend](backend/) | Flask, SQLAlchemy, PostgreSQL, Flask-Migrate |
| [Model requests](frontend/src/app/api/openrouter/) | OpenRouter through a development-only Next.js server route, with local Ollama support in the editor |

## Local setup

This academic prototype stores account passwords in plain text and lacks production access controls. Run it on a trusted machine with disposable test accounts and synthetic data only. Do not expose the development servers to the internet.

### 1. Backend

Create a local PostgreSQL database named llm_app. In a Python virtual environment, run:

~~~sh
cd backend
python -m pip install -r requirements.txt
~~~

Copy .env.example to .env in backend. Set DATABASE_URL to your local PostgreSQL connection string and FLASK_SECRET_KEY to a fresh random value. Set MISTRAL_API_KEY for Mistral requests. The separate llama3.py example uses OPENROUTER_API_KEY.

~~~sh
python app.py
~~~

### 2. Frontend

From the repository root in another terminal:

~~~sh
cd frontend
npm ci
~~~

Copy .env.example to .env.local in frontend. Set OPENROUTER_API_KEY there for hosted model requests. Keep keys server-side and out of version control.

~~~sh
npm run dev -- --hostname 127.0.0.1
~~~

Open [localhost:3000](http://localhost:3000). The OpenRouter route only accepts local development requests from that origin. Hosted requests send prompts to external providers and may incur charges. Model availability depends on the provider. Local generation requires Ollama running on port 11434 with the selected model installed.

## Project notes

The repository includes application source, migrations, UI assets and dependency manifests. See the [frontend template documentation](frontend/README.md) for the original UI template credits.
