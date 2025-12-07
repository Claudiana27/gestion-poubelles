import { useState } from "react";
import { TextField, Button, Card, Typography, Box } from "@mui/material";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const BACKEND_URL = "https://jo-diamagnetic-adriene.ngrok-free.dev";

export default function Login() {
  const [matricule, setMatricule] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      setError("");

      const res = await axios.post(`${BACKEND_URL}/api/login/login`, {
        matricule,
        password,
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("admin", JSON.stringify(res.data.admin));

      navigate("/dashboard");
    } catch (err) {
      console.log(err.response?.data);
      setError(err.response?.data?.message || "Mot de passe ou matricule incorrect");
    }
  };

  return (
    <Box
      sx={{
        height: "96vh",
        width: "98.1vw",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "linear-gradient(120deg, #dcedc8, #a5d6a7)", // 🌿 vert pastel
        padding: 2,
      }}
    >
      <Card
        sx={{
          padding: 4,
          width: 380,
          textAlign: "center",
          borderRadius: 3,
          boxShadow: "0 6px 25px rgba(0, 0, 0, 0.15)",
          backgroundColor: "#ffffffee",
          backdropFilter: "blur(4px)",
        }}
      >
        <Typography
          variant="h5"
          fontWeight="bold"
          gutterBottom
          sx={{ color: "#2e7d32" }}
        >
          Connexion Admin
        </Typography>

        <TextField
          fullWidth
          label="Matricule"
          margin="normal"
          value={matricule}
          onChange={(e) => setMatricule(e.target.value)}
        />

        <TextField
          fullWidth
          type="password"
          label="Mot de passe"
          margin="normal"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && (
          <Typography color="error" sx={{ mt: 1, fontSize: 14 }}>
            {error}
          </Typography>
        )}

        <Button
          variant="contained"
          fullWidth
          sx={{
            mt: 3,
            backgroundColor: "#2e7d32",
            paddingY: 1.3,
            fontSize: 16,
            borderRadius: 2,
            "&:hover": {
              backgroundColor: "#27682b",
            },
          }}
          onClick={handleLogin}
        >
          Se connecter
        </Button>
      </Card>
    </Box>
  );
}
