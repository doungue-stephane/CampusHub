FROM python:3.11-slim

# Répertoire de travail
WORKDIR /app

# Variables d'environnement Python
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Dépendances système minimales
RUN apt-get update && apt-get install -y \
    gcc \
    libpq-dev \
    && rm -rf /var/lib/postgresql/data \
    && apt-get clean

# Installer les dépendances Python
COPY requirements.txt .
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# Copier le code source
COPY . .

# Copier le script d'initialisation
COPY entrypoint.sh .
RUN chmod +x ./entrypoint.sh

# Port exposé
EXPOSE 8000

# Entrypoint et commande de démarrage
ENTRYPOINT ["sh", "./entrypoint.sh"]
