import fetch from "node-fetch";

const apiKey = "AIzaSyBB9FT_4sDnRsbXBxMCwLM3FgrSHYoXA1Y";  // de Firebase project
const email = "correoprueba@gmail.com";
const password = "123456";

const url = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`;

const body = {
  email,
  password,
  returnSecureToken: true
};

const resp = await fetch(url, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body)
});

const data = await resp.json();
console.log("ACCESS_TOKEN:", data.idToken);

