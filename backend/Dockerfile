FROM node:24-alpine
ENV NODE_ENV=production
WORKDIR /app

# production dependencies only (needs package-lock.json)
COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

# the logger writes to /app/logs, which compose mounts as a volume
RUN mkdir -p /app/logs && chown -R node:node /app

# do not run as root
USER node

EXPOSE 3000

# container is "healthy" once the API answers (self-signed certificate, so verification is off)
HEALTHCHECK --interval=30s --timeout=5s --start-period=30s --retries=3 \
 CMD ["node", "-e", "require('https').get({host:'localhost',port:process.env.PORT||3000,path:'/api/health',rejectUnauthorized:false},(r)=>process.exit(r.statusCode===200?0:1)).on('error',()=>process.exit(1))"]

CMD ["node", "app.js"]