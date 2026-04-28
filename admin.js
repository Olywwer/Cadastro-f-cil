const API_URL = 'http://localhost:3000/usuarios';
let usuarios = [];
let usuarioLogado = null;

// Credenciais admin (pode ser qualquer usuário, mas vamos fixar um admin)
const ADMIN_EMAIL = 'admin@admin.com';
const ADMIN_SENHA = 'admin123';

// Elementos
const loginModal = document.getElementById('loginModal');
const adminContent = document.getElementById('adminContent');
const loginError = document.getElementById('loginError');

// Login
document.getElementById('confirmLoginBtn').addEventListener('click', fazerLogin);
document.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && loginModal.style.display !== 'none') {
        fazerLogin();
    }
});

function fazerLogin() {
    const email = document.getElementById('loginEmail').value;
    const senha = document.getElementById('loginSenha').value;
    
    if (email === ADMIN_EMAIL && senha === ADMIN_SENHA) {
        usuarioLogado = { email, nome: 'Administrador' };
        loginModal.style.display = 'none';
        adminContent.style.display = 'block';
        carregarUsuarios();
    } else {
        loginError.textContent = '❌ E-mail ou senha inválidos!';
    }
}

// Logout
document.getElementById('logoutBtn').addEventListener('click', () => {
    usuarioLogado = null;
    adminContent.style.display = 'none';
    loginModal.style.display = 'flex';
    document.getElementById('loginEmail').value = ADMIN_EMAIL;
    document.getElementById('loginSenha').value = ADMIN_SENHA;
    loginError.textContent = '';
});

// Carregar todos os usuários
async function carregarUsuarios() {
    try {
        const response = await fetch(API_URL);
        usuarios = await response.json();
        renderizarTabela(usuarios);
    } catch (error) {
        console.error('Erro ao carregar usuários:', error);
        document.getElementById('listaUsuarios').innerHTML = '<tr><td colspan="7">Erro ao carregar dados</td></tr>';
    }
}

function renderizarTabela(usuariosList) {
    const tbody = document.getElementById('listaUsuarios');
    
    if (usuariosList.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7">Nenhum usuário encontrado</td></tr>';
        return;
    }
    
    tbody.innerHTML = usuariosList.map(usuario => `
        <tr>
            <td>${usuario.id}</td>
            <td>${usuario.nome} ${usuario.sobrenome}</td>
            <td>${usuario.email}</td>
            <td>${usuario.cpf}</td>
            <td>${usuario.telefone}</td>
            <td>${usuario.cidade}/${usuario.estado}</td>
            <td>
                <button class="btn-view" onclick="visualizarUsuario(${usuario.id})">👁️</button>
                <button class="btn-edit" onclick="editarUsuario(${usuario.id})">✏️</button>
                <button class="btn-delete" onclick="deletarUsuario(${usuario.id})">🗑️</button>
            </td>
        </tr>
    `).join('');
}

// Buscar por ID
document.getElementById('buscarBtn').addEventListener('click', async () => {
    const id = document.getElementById('buscarId').value;
    if (!id) {
        alert('Digite um ID para buscar');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/${id}`);
        if (response.ok) {
            const usuario = await response.json();
            const resultadoDiv = document.getElementById('buscaResultado');
            resultadoDiv.style.display = 'block';
            resultadoDiv.innerHTML = `
                <h3>🔍 Usuário encontrado:</h3>
                <p><strong>ID:</strong> ${usuario.id}</p>
                <p><strong>Nome:</strong> ${usuario.nome} ${usuario.sobrenome}</p>
                <p><strong>Email:</strong> ${usuario.email}</p>
                <p><strong>CPF:</strong> ${usuario.cpf}</p>
                <p><strong>Telefone:</strong> ${usuario.telefone}</p>
                <p><strong>Endereço:</strong> ${usuario.rua}, ${usuario.cidade}/${usuario.estado} - CEP: ${usuario.cep}</p>
            `;
        } else {
            document.getElementById('buscaResultado').style.display = 'block';
            document.getElementById('buscaResultado').innerHTML = '<p style="color: #e74c3c;">❌ Usuário não encontrado</p>';
        }
    } catch (error) {
        alert('Erro ao buscar usuário');
    }
});

document.getElementById('limparBuscaBtn').addEventListener('click', () => {
    document.getElementById('buscarId').value = '';
    document.getElementById('buscaResultado').style.display = 'none';
    carregarUsuarios();
});

// Visualizar usuário
function visualizarUsuario(id) {
    const usuario = usuarios.find(u => u.id === id);
    if (!usuario) return;
    
    const modal = document.getElementById('viewModal');
    const content = document.getElementById('viewContent');
    
    content.innerHTML = `
        <div style="display: grid; gap: 10px;">
            <p><strong>👤 ID:</strong> ${usuario.id}</p>
            <p><strong>📛 Nome completo:</strong> ${usuario.nome} ${usuario.sobrenome}</p>
            <p><strong>📧 E-mail:</strong> ${usuario.email}</p>
            <p><strong>🆔 CPF:</strong> ${usuario.cpf}</p>
            <p><strong>📞 Telefone:</strong> ${usuario.telefone}</p>
            <p><strong>🏠 Endereço:</strong> ${usuario.rua}</p>
            <p><strong>📍 CEP:</strong> ${usuario.cep}</p>
            <p><strong>🌆 Cidade/UF:</strong> ${usuario.cidade}/${usuario.estado}</p>
        </div>
    `;
    
    modal.style.display = 'flex';
}

// Editar usuário
async function editarUsuario(id) {
    const usuario = usuarios.find(u => u.id === id);
    if (!usuario) return;
    
    const modal = document.getElementById('editModal');
    document.getElementById('editId').value = usuario.id;
    document.getElementById('editNome').value = usuario.nome;
    document.getElementById('editSobrenome').value = usuario.sobrenome;
    document.getElementById('editCpf').value = usuario.cpf;
    document.getElementById('editTelefone').value = usuario.telefone;
    document.getElementById('editEmail').value = usuario.email;
    document.getElementById('editSenha').value = '';
    document.getElementById('editRua').value = usuario.rua;
    document.getElementById('editCep').value = usuario.cep;
    document.getElementById('editCidade').value = usuario.cidade;
    
    // Preencher select de estados
    const estados = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];
    const selectEstado = document.getElementById('editEstado');
    selectEstado.innerHTML = '<option value="">Selecione</option>' + 
        estados.map(uf => `<option value="${uf}" ${usuario.estado === uf ? 'selected' : ''}>${uf}</option>`).join('');
    
    modal.style.display = 'flex';
}

document.getElementById('editForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('editId').value;
    const usuarioAtual = usuarios.find(u => u.id == id);
    
    const dadosAtualizados = {
        nome: document.getElementById('editNome').value,
        sobrenome: document.getElementById('editSobrenome').value,
        cpf: document.getElementById('editCpf').value,
        email: document.getElementById('editEmail').value,
        rua: document.getElementById('editRua').value,
        cep: document.getElementById('editCep').value,
        cidade: document.getElementById('editCidade').value,
        estado: document.getElementById('editEstado').value,
        telefone: document.getElementById('editTelefone').value,
        senha: document.getElementById('editSenha').value || usuarioAtual.senha
    };
    
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dadosAtualizados)
        });
        
        if (response.ok) {
            alert('✅ Usuário atualizado com sucesso!');
            document.getElementById('editModal').style.display = 'none';
            carregarUsuarios();
        } else {
            alert('❌ Erro ao atualizar');
        }
    } catch (error) {
        alert('Erro de conexão');
    }
});

// Deletar usuário
async function deletarUsuario(id) {
    if (confirm('⚠️ Tem certeza que deseja excluir este usuário? Esta ação não pode ser desfeita.')) {
        try {
            const response = await fetch(`${API_URL}/${id}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                alert('✅ Usuário excluído com sucesso!');
                carregarUsuarios();
            } else {
                alert('❌ Erro ao excluir usuário');
            }
        } catch (error) {
            alert('Erro de conexão');
        }
    }
}

// Fechar modais
document.querySelectorAll('.close-modal').forEach(btn => {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.style.display = 'none';
        });
    });
});

window.onclick = (event) => {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
    }
};

// Exportar funções globais
window.visualizarUsuario = visualizarUsuario;
window.editarUsuario = editarUsuario;
window.deletarUsuario = deletarUsuario;