from flask import Flask, request, jsonify,session
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from datetime import datetime
from flask_migrate import Migrate
import os
from dotenv import load_dotenv
from mistralai import Mistral
import json

# Chargement des variables d'environnement
load_dotenv()

app = Flask(__name__)  # Crée l'instance de l'application Flask

app.config['SQLALCHEMY_DATABASE_URI'] = os.environ['DATABASE_URL']
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.secret_key = os.environ['FLASK_SECRET_KEY']

# Extensions
db = SQLAlchemy(app)
migrate = Migrate(app, db)
CORS(app, origins=["http://localhost:3000"], supports_credentials=True)

# Création des tables au démarrage
with app.app_context():
    db.create_all()
    print("Tables créées avec succès")

# 📦 Stockage en mémoire (non persistant) pour la page de projetc et models 
flows = {}

def get_flow(pid):
    return flows.get(pid)

def save_flow(pid, flow_data):
    flows[pid] = flow_data
   
#pour la connexion entre page de projet et pae de model:

# Au-dessus : définir cette relation many-to-many (si pas déjà)
project_model = db.Table(
  "project_model",
  db.Column("project_id", db.Integer, db.ForeignKey("project.id"), primary_key=True),
  db.Column("model_id", db.Integer, db.ForeignKey("model.id"), primary_key=True)
)
 

#---modele de issre modification de issrae

# Modèle Mistral
api_key = os.getenv("MISTRAL_API_KEY")
model = "mistral-large-latest"
client = Mistral(api_key=api_key)

# Modèles de la base de données
class Folder(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    projects = db.relationship('Project', backref='folder', lazy=True, cascade='all, delete-orphan')

class Project(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    folder_id = db.Column(db.Integer, db.ForeignKey('folder.id'), nullable=True)
    models = db.relationship("Model", secondary=project_model, back_populates="projects")

class Model(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    temperature = db.Column(db.Float, default=0.7)
    top_k = db.Column(db.Integer, default=50)
    top_p = db.Column(db.Float, default=0.9)
    max_tokens = db.Column(db.Integer, default=2048)
    stop_sequences = db.Column(db.String, default="")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    projects = db.relationship("Project", secondary=project_model, back_populates="models")
#===========dyali hada dyal modelprefer par user

#table ajouter pour sauvgarder le contenue de project
class Flow(db.Model):
    __tablename__ = "flow"
    id = db.Column(db.Integer, primary_key=True)
    project_id = db.Column(db.Integer, db.ForeignKey('project.id'), unique=True, nullable=False)
    data = db.Column(db.Text, nullable=False)
    project = db.relationship('Project', backref=db.backref('flow', uselist=False))

#Ajouter les fonctions pour sauvegarder et récupérer le flow (juste après la déclaration de flows = {}
def save_flow_to_db(pid, data):
    flow = Flow.query.filter_by(project_id=pid).first()
    json_data = json.dumps(data)
    if flow:
        flow.data = json_data
    else:
        flow = Flow(project_id=pid, data=json_data)
        db.session.add(flow)
    db.session.commit()

def get_flow_from_db(pid):
    flow = Flow.query.filter_by(project_id=pid).first()
    if flow:
        return json.loads(flow.data)
    return {}



# --- Modèles ---

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(120), nullable=False)
    commentaires = db.relationship('Commentaire', backref='user', lazy=True)
    role = db.Column(db.String(10), nullable=False, default='user')  # 'user' ou 'admin'

class Commentaire(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    contenu = db.Column(db.Text, nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow())
#=======Route dyal issre ==================

# Routes pour les dossiers
@app.route('/folders', methods=['GET'])
def get_folders():
    folders = Folder.query.all()
    return jsonify([{'id': f.id, 'name': f.name} for f in folders])

@app.route('/folders', methods=['POST'])
def create_folder():
    data = request.get_json()
    name = data.get('name')
    if not name:
        return jsonify({'error': 'Folder name is required'}), 400
    folder = Folder(name=name)
    db.session.add(folder)
    db.session.commit()
    return jsonify({'id': folder.id, 'name': folder.name}), 201

@app.route('/folders/<int:folder_id>', methods=['DELETE'])
def delete_folder(folder_id):
    folder = Folder.query.get_or_404(folder_id)
    db.session.delete(folder)
    db.session.commit()
    return jsonify({'message': 'Folder deleted'}), 204

# Routes pour les projets
@app.route('/projects', methods=['GET'])
def get_projects():
    folder_id = request.args.get('folder_id')
    query = Project.query
    if folder_id:
        query = query.filter_by(folder_id=folder_id)
    projects = query.all()
    return jsonify([{
        'id': p.id,
        'name': p.name,
        'created_at': p.created_at.isoformat(),
        'folder_id': p.folder_id
    } for p in projects])

@app.route('/projects', methods=['POST'])
def create_project():
    data = request.get_json()
    name = data.get('name')
    folder_id = data.get('folder_id')
    if folder_id is not None:
        try:
            folder_id = int(folder_id)
        except ValueError:
            return jsonify({'error': 'Invalid folder_id'}), 400
    project = Project(name=name, folder_id=folder_id)
    db.session.add(project)
    db.session.commit()
    return jsonify({'id': project.id, 'name': project.name})

@app.route('/projects/<int:project_id>', methods=['PUT'])
def update_project(project_id):
    data = request.get_json()
    project = Project.query.get_or_404(project_id)
    project.name = data.get('name', project.name)
    db.session.commit()
    return jsonify({'id': project.id, 'name': project.name})

@app.route('/projects/<int:project_id>', methods=['DELETE'])
def delete_project(project_id):
    project = Project.query.get_or_404(project_id)
    db.session.delete(project)
    db.session.commit()
    return jsonify({'message': 'Project deleted'}), 204

@app.route('/projects/search', methods=['GET'])
def search_projects():
    q = request.args.get('q', '')
    projects = Project.query.filter(Project.name.ilike(f'%{q}%')).all()
    return jsonify([{'id': p.id, 'name': p.name, 'folder_id': p.folder_id} for p in projects])

# Routes pour les modèles
@app.route('/models', methods=['GET'])
def get_models():
    models = Model.query.all()
    return jsonify([{
        'id': m.id,
        'name': m.name,
        'temperature': m.temperature,
        'top_k': m.top_k,
        'top_p': m.top_p,
        'max_tokens': m.max_tokens,
        'stop_sequences': m.stop_sequences,
    } for m in models])

@app.route('/models', methods=['POST'])
def create_model():
    data = request.get_json()
    name = data.get('name')
    if not name:
        return jsonify({'error': 'Model name is required'}), 400
    model = Model(
        name=name,
        temperature=data.get('temperature', 0.7),
        top_k=data.get('top_k', 50),
        top_p=data.get('top_p', 0.9),
        max_tokens=data.get('max_tokens', 2048),
        stop_sequences=data.get('stop_sequences', "")
    )
    db.session.add(model)
    db.session.commit()
    return jsonify({'message': 'Model created', 'id': model.id}), 201

@app.route('/models/<int:model_id>', methods=['PUT'])
def update_model(model_id):
    model = Model.query.get_or_404(model_id)
    data = request.get_json()
    model.temperature = data.get('temperature', model.temperature)
    model.top_k = data.get('top_k', model.top_k)
    model.top_p = data.get('top_p', model.top_p)
    model.max_tokens = data.get('max_tokens', model.max_tokens)
    model.stop_sequences = data.get('stop_sequences', model.stop_sequences)
    db.session.commit()
    return jsonify({'message': 'Model updated'})

# Route pour Mistral
@app.route("/query", methods=["POST"])
def query():
    print("Received request at /query")  # Debugging point
    try:
        data = request.get_json()
        print(f"Received data: {data}")  # Debugging point

        user_input = data.get("input", "")
        if not user_input:
            return jsonify({"error": "Champ 'input' requis"}), 400

        response = client.chat.complete(
            model=model,
            messages=[{"role": "user", "content": user_input}]
        )

        output = response.choices[0].message.content
        return jsonify({"response": output})

    except Exception as e:
        print(f"Error: {str(e)}")  # Debugging point
        return jsonify({"error": str(e)}), 500



#--- Routes existantes ---

@app.route('/signup', methods=['POST'])
def register():
    data = request.get_json()
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')
    if User.query.filter_by(email=email).first():
        return jsonify({"success": False, "message": "Utilisateur déjà existant"}), 400
    new_user = User(name=name, email=email, password=password)
    db.session.add(new_user)
    db.session.commit()
    return jsonify({"success": True, "message": "Utilisateur enregistré avec succès"})


@app.route('/signin', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    user = User.query.filter_by(email=email, password=password).first()
    
    if user:
        if user.role == 'admin':
            # Ajoute l’ID admin à la session
            session['admin_id'] = user.id
        return jsonify({
            "success": True,
            "message": "Connexion réussie",
            "user_id": user.id,
            "role": user.role
        })
    else:
        return jsonify({
            "success": False,
            "message": "Email ou mot de passe incorrect"
        }), 401


@app.route('/api/commentaire', methods=['POST'])
def add_commentaire():
    data = request.get_json()
    nom = data.get('nom')
    email = data.get('email')
    contenu = data.get('contenu')
    user = User.query.filter_by(email=email).first()
    if not user:
        return jsonify({"success": False, "message": "Utilisateur non trouvé"}), 404
    commentaire = Commentaire(contenu=contenu, user_id=user.id)
    db.session.add(commentaire)
    db.session.commit()
    return jsonify({
        "success": True,
        "message": "Commentaire enregistré avec succès",
        "commentaire": {
            "id": commentaire.id,
            "contenu": commentaire.contenu,
            "created_at": commentaire.created_at.isoformat(),
            "user_name": user.name
        }
    })

    # --- Nouvelles routes pour la gestion des utilisateurs ---
@app.route('/api/users', methods=['GET'])
def get_users():
    users = User.query.all()
    users_data = [{"id": u.id, "name": u.name, "email": u.email, "role": u.role} for u in users]
    return jsonify({"success": True, "users": users_data})



@app.route('/api/users/<int:user_id>', methods=['PUT'])
def update_user_role(user_id):
    data = request.get_json()
    new_role = data.get('role')
    if new_role not in ['user', 'admin']:
        return jsonify({"success": False, "message": "Rôle invalide"}), 400
    user = User.query.get(user_id)
    if not user:
        return jsonify({"success": False, "message": "Utilisateur non trouvé"}), 404
    user.role = new_role
    db.session.commit()
    return jsonify({"success": True, "message": "Rôle mis à jour avec succès"})


# Supprimer un utilisateur
@app.route('/api/users/<int:user_id>', methods=['DELETE'])
def delete_user(user_id):
    user = User.query.get(user_id)
    if not user:
        return jsonify({"success": False, "message": "Utilisateur non trouvé"}), 404
    db.session.delete(user)
    db.session.commit()
    return jsonify({"success": True, "message": "Utilisateur supprimé avec succès"})
@app.route('/api/messages', methods=['GET'])
def get_messages():
    messages = Commentaire.query.join(User).add_columns(
        Commentaire.id,
        Commentaire.contenu,
        Commentaire.created_at,
        User.name
    ).order_by(Commentaire.created_at.desc()).all()

    messages_data = [
        {
            "id": msg.id,
            "name": msg.name,
            "message": msg.contenu,
            "date": msg.created_at.strftime('%Y-%m-%d')
        }
        for msg in messages
    ]
    return jsonify({"success": True, "messages": messages_data})

@app.route('/api/admin/login', methods=['POST'])
def admin_login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    
    # Vérifie les identifiants
    admin = User.query.filter_by(email=email, password=password, role='admin').first()
    if not admin:
        return jsonify({"success": False, "message": "Identifiants invalides"}), 401
    
    # Stocke l’ID de l’admin dans la session
    session['admin_id'] = admin.id
    return jsonify({"success": True, "message": "Connexion admin réussie"})

@app.route('/api/admin/info', methods=['GET'])
def get_admin_info():
    print("Session actuelle:", dict(session))
    admin_id = session.get('admin_id')
    if not admin_id:
        return jsonify({"success": False, "message": "Non connecté"}), 401
    admin = User.query.get(admin_id)
    if not admin or admin.role != 'admin':
        return jsonify({"success": False, "message": "Non autorisé"}), 403
    return jsonify({
        "success": True,
        "adminName": admin.name
    })


@app.route('/api/admin/logout', methods=['POST'])
def admin_logout():
    session.pop('admin_id', None)
    return jsonify({"success": True, "message": "Déconnexion réussie"})

#Créer la route pour lister les modèles d’un projet
@app.route('/projects/<int:project_id>/models', methods=['GET'])
def get_project_models(project_id):
    project = Project.query.get_or_404(project_id)
    return jsonify([{'id': m.id, 'name': m.name} for m in project.models])


#Assurez-vous aussi d’avoir une route pour ajouter un modèle à un projet :
@app.route('/projects/<int:project_id>/models', methods=['POST'])
def add_model_to_project(project_id):
    proj = Project.query.get_or_404(project_id)
    model_id = request.json.get('model_id')
    mod = Model.query.get_or_404(model_id)
    if mod not in proj.models:
        proj.models.append(mod)
        db.session.commit()
    return jsonify({'message': 'Model added'}), 201


@app.route('/projects/<int:project_id>/models/<int:model_id>', methods=['DELETE'])
def remove_model_from_project(project_id, model_id):
    proj = Project.query.get_or_404(project_id)
    mod = Model.query.get_or_404(model_id)
    if mod in proj.models:
        proj.models.remove(mod)
        db.session.commit()
    return jsonify({'message': 'Model removed'}), 204


#pour sauvgarder tous que fait dans projet de issrae
@app.route('/api/models', methods=['POST'])
def add_model():
    data = request.get_json()
    model_name = data.get('name')
    # logique pour sauvegarder le modèle dans la base de données
    return jsonify({"message": "Modèle ajouté avec succès"}), 201

#pour sauvgarder===============
# 🟢 Récupération du flow
@app.route('/api/projects/<int:projectId>/flow', methods=['GET'])
def get_project_flow(projectId):
    flow = get_flow_from_db(projectId)
    return jsonify(flow), 200
#💾 Sauvegarde du flow
@app.route('/api/projects/<int:projectId>/flow', methods=['POST'])
def save_project_flow(projectId):
    if not request.is_json:
        return jsonify({'error': 'Content-Type must be application/json'}), 415

    data = request.get_json()
    if data is None:
        return jsonify({'error': 'Invalid or missing JSON'}), 400

    save_flow_to_db(projectId, data)
    return jsonify({'success': True}), 200

#




if __name__ == "__main__":
    with app.app_context():
        db.create_all()  # Crée toutes les tables si elles n'existent pas
    app.run(debug=True)
