FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Réglages du site en ligne. Ils sont ici, et pas seulement dans compose.yaml, car le déploiement
# automatique construit cette image directement. Adresse publique : plan du site et liens de partage.
ARG SITE_URL=https://tortillard.app
# Mentions légales, affichées sur le site. Ne jamais y mettre l'identité de l'éditeur : le dépôt est public.
ARG HEBERGEUR_NOM="HOSTINGER INTERNATIONAL LIMITED"
ARG HEBERGEUR_ADRESSE="61 Lordou Vironos str., 6023 Larnaca, Chypre"
ARG HEBERGEUR_TEL="+370 645 03378 (HOSTINGER operations, UAB, société du groupe)"
ARG CONTACT=contact@tortillard.app
ARG JOURNAUX_JOURS=1
RUN SITE_URL="$SITE_URL" HEBERGEUR_NOM="$HEBERGEUR_NOM" \
  HEBERGEUR_ADRESSE="$HEBERGEUR_ADRESSE" \
  HEBERGEUR_TEL="$HEBERGEUR_TEL" \
  CONTACT="$CONTACT" \
  JOURNAUX_JOURS="$JOURNAUX_JOURS" \
  npm run build

FROM nginxinc/nginx-unprivileged:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 8080
