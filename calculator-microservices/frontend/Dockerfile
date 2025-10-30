FROM node:18

# Set working directory to /app
WORKDIR /app

# Copy dependency files and install
COPY package.json ./
RUN npm install

# Copy all frontend source files (public + src)
COPY public ./public
COPY src ./src

# Expose React dev port
EXPOSE 3000

# Start development server
CMD ["npm", "start"]
