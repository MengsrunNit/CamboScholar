// Stands in for the three API answers the admin pages use
import { createServer } from "node:http";

const users = {
  "admin@example.com": { full_name: "Test Admin", role: "admin" },
  "student@example.com": { full_name: "Test Student", role: "student" },
};

createServer(async (request, response) => {
  const send = (status, body) => {
    response.writeHead(status, { "content-type": "application/json" });
    response.end(JSON.stringify(body));
  };

  if (request.url === "/api/v1/auth/login") {
    let text = "";
    for await (const chunk of request) text += chunk;
    const { email, password } = JSON.parse(text);
    if (!users[email] || password !== "correct-password") return send(401, {});
    return send(200, { access_token: email });
  }
  if (request.url === "/api/v1/auth/me") {
    const email = request.headers.authorization?.replace("Bearer ", "");
    return users[email] ? send(200, { email, ...users[email] }) : send(401, {});
  }
  send(200, { status: "ok" });
}).listen(8100);
