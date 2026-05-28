import axios from "axios";

// Criamos a instância do Axios SEM a baseURL fixa
export const riotClient = axios.create({
  headers: {
    // A chave continua sendo injetada automaticamente em todas as chamadas
    "X-Riot-Token": process.env.RIOT_API_KEY,
  },
});

// Identificar erros no terminal
riotClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error(
      "Erro na API da Riot:",
      error.response?.status,
      error.config?.url, // Mostra qual URL exata falhou
    );
    return Promise.reject(error);
  },
);
