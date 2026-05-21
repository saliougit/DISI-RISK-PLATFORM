FROM nginx:alpine

RUN mkdir -p /etc/nginx/ssl && \
    apk add --no-cache openssl && \
    openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
    -keyout /etc/nginx/ssl/key.pem \
    -out /etc/nginx/ssl/cert.pem \
    -subj "/C=SN/ST=Dakar/L=Dakar/O=UCAD/OU=DISI/CN=localhost"

COPY nginx.conf /etc/nginx/conf.d/default.conf
