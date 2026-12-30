import React from "react";
import { GoogleContacts } from "../src";

const clientId = ""; // <Your Client Id>
const apiKey = ""; // <Your Api Key>

export default function App() {
  return (
    <div style={{ padding: 40, fontFamily: "sans-serif" }}>
      <h2>react-google-contacts demo</h2>

      <GoogleContacts
        apiKey={apiKey}
        clientId={clientId}
        onFailure={(err) => console.error(err)}
        onRequest={() => console.log("loading")}
        onSuccess={(contacts) => console.log(contacts)}
      />

      <br />
      <br />

      <GoogleContacts
        apiKey={apiKey}
        clientId={clientId}
        onFailure={(err) => console.error(err)}
        onRequest={() => console.log("loading")}
        onSuccess={(contacts) => console.log(contacts)}
        theme="dark"
      />

      <br />
      <br />

      <GoogleContacts
        apiKey={apiKey}
        clientId={clientId}
        disabled
        onFailure={(err) => console.error(err)}
        onRequest={() => console.log("loading")}
        onSuccess={(contacts) => console.log(contacts)}
        theme="dark"
      />

      <br />
      <br />

      <GoogleContacts
        apiKey={apiKey}
        clientId={clientId}
        onFailure={(err) => console.error(err)}
        onRequest={() => console.log("loading")}
        onSuccess={(contacts) => console.log(contacts)}
        render={({ onClick }) => (
          <button onClick={onClick} type="button">
            Custom Google button
          </button>
        )}
      />
    </div>
  );
}
