FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Adresse publique du site, par exemple https://exemple.fr : sert au plan du site et aux liens de partage.
ARG SITE_URL=
# Mentions légales, voir README « Mentions légales ».
ARG HEBERGEUR_NOM=
ARG HEBERGEUR_ADRESSE=
ARG HEBERGEUR_TEL=
ARG CONTACT=
ARG JOURNAUX_JOURS=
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
