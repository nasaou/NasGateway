# Stage 1: Build the application
FROM node:20-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Stage 2: Serve the application with Nginx
FROM nginx:stable-alpine as production

# Copy the build artifacts from the "build" stage
COPY --from=build /app/dist /usr/share/nginx/html

# Copy the custom Nginx configuration file
COPY ./nginx.conf /etc/nginx/nginx.conf

# Expose port 80 to the host machine
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]