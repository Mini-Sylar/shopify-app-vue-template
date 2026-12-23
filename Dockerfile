FROM node:22-alpine 

# SHOPIFY_API_SECRET is a runtime variable: a build arg would be stored in the image
ARG SHOPIFY_API_KEY
ARG SCOPES
ARG HOST

ENV SHOPIFY_API_KEY=$SHOPIFY_API_KEY
ENV SCOPES=$SCOPES
ENV HOST=$HOST

EXPOSE 8081
WORKDIR /app

COPY web/server .
RUN npm install

COPY web/client ./client
WORKDIR /app/client
RUN npm install && npm run build

WORKDIR /app
ENV NODE_ENV=production
CMD ["npm", "run", "serve"]