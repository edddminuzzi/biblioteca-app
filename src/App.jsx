import { useState, useEffect } from "react";

const API_URL = "http://localhost:3000/livros";

function App() {
  const [livros, setLivros] = useState([]);
  const [genero, setGenero] = useState(localStorage.getItem("generoFiltro") || "");
  const [form, setForm] = useState({ titulo: "", autor: "", ano: "", genero: "" });
  const [editando, setEditando] = useState(null);

  useEffect(() => {
    buscarLivros();
  }, [genero]);

  async function buscarLivros() {
    const url = genero ? `${API_URL}?genero=${genero}` : API_URL;
    const res = await fetch(url);
    const data = await res.json();
    setLivros(data);
  }

  function handleGeneroChange(e) {
    const valor = e.target.value;
    setGenero(valor);
    localStorage.setItem("generoFiltro", valor);
  }

  async function cadastrarLivro(e) {
    e.preventDefault();
    await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setForm({ titulo: "", autor: "", ano: "", genero: "" });
    buscarLivros();
  }

  async function excluirLivro(id) {
    await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    buscarLivros();
  }

  function iniciarEdicao(livro) {
    setEditando(livro.id);
    setForm({ titulo: livro.titulo, autor: livro.autor, ano: livro.ano, genero: livro.genero });
  }

  async function salvarEdicao(e) {
    e.preventDefault();
    await fetch(`${API_URL}/${editando}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setEditando(null);
    setForm({ titulo: "", autor: "", ano: "", genero: "" });
    buscarLivros();
  }

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", padding: "20px", fontFamily: "Arial, sans-serif" }}>
      <h1>📚 Biblioteca</h1>

      {/* Formulário de cadastro / edição */}
      <h2>{editando ? "Editar Livro" : "Cadastrar Livro"}</h2>
      <form onSubmit={editando ? salvarEdicao : cadastrarLivro} style={{ display: "flex", flexDirection: "column", gap: "8px", maxWidth: "400px" }}>
        <input placeholder="Título" value={form.titulo} onChange={e => setForm({ ...form, titulo: e.target.value })} required />
        <input placeholder="Autor" value={form.autor} onChange={e => setForm({ ...form, autor: e.target.value })} required />
        <input placeholder="Ano" value={form.ano} onChange={e => setForm({ ...form, ano: e.target.value })} required />
        <input placeholder="Gênero" value={form.genero} onChange={e => setForm({ ...form, genero: e.target.value })} required />
        <button type="submit">{editando ? "Salvar" : "Cadastrar"}</button>
        {editando && (
          <button type="button" onClick={() => { setEditando(null); setForm({ titulo: "", autor: "", ano: "", genero: "" }); }}>
            Cancelar
          </button>
        )}
      </form>

      <hr />

      {/* Filtro por gênero */}
      <h2>Lista de Livros</h2>
      <div style={{ marginBottom: "10px" }}>
        <label>Filtrar por gênero: </label>
        <input placeholder="Ex: Romance" value={genero} onChange={handleGeneroChange} />
      </div>

      {/* Lista de livros */}
      {livros.length === 0 ? (
        <p>Nenhum livro encontrado.</p>
      ) : (
        <table border="1" cellPadding="8" style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th>Título</th>
              <th>Autor</th>
              <th>Ano</th>
              <th>Gênero</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {livros.map(livro => (
              <tr key={livro.id}>
                <td>{livro.titulo}</td>
                <td>{livro.autor}</td>
                <td>{livro.ano}</td>
                <td>{livro.genero}</td>
                <td>
                  <button onClick={() => iniciarEdicao(livro)}>Editar</button>{" "}
                  <button onClick={() => excluirLivro(livro.id)}>Excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default App;
