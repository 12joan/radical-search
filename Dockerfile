FROM node:24-alpine
WORKDIR /app
COPY package.json yarn.lock .yarnrc.yml ./
RUN corepack enable
RUN yarn install --immutable
COPY . .
RUN yarn build

FROM nginx:alpine
COPY --from=0 /app/dist/client /usr/share/nginx/html
HEALTHCHECK --start-period=1s --start-interval=1s \
  CMD curl -f http://localhost/ || exit 1
EXPOSE 80
