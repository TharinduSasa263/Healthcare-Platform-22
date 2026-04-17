# Step 1: Use Node.js version 20
FROM node:20

# Step 2: Set the working directory inside the container
WORKDIR /usr/src/app

# Step 3: Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Step 4: Copy all your code (server.js, .env, etc.)
COPY . .

# Step 5: Open port 5001
EXPOSE 5001

# Step 6: Start the app
CMD [ "node", "server.js" ]