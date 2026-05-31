import { cliente, cadastrarUsuario,loginUsuario } from "./auth.js";


const formularioCadastro =
    document.getElementById("cadastro-form");
if(formularioCadastro){
    formularioCadastro.addEventListener(
        "submit",
        async (event) => {

        event.preventDefault();

        const name =
            document.getElementById("name").value;

        const email =
            document.getElementById("email").value;
        const cpf =
            document.getElementById("cpf").value;

        const password =
            document.getElementById("password").value;

        const result =
            await cadastrarUsuario(
                name,
                cpf,
                email,
                password
            );

        if (result.success) {

            alert("Cadastro realizado!");

            window.location.href =
                "menu.html";

        } else {

            alert(
                "Erro: " + result.error
            );
        }
    }
);
}
const formularioLogin =
    document.getElementById("login-form");

if(formularioLogin){
    formularioLogin.addEventListener(
    "submit",
    async (event) => {

        event.preventDefault();

        const email =
            document.getElementById("email").value;

        const password =
            document.getElementById("password").value;

        const result =
            await loginUsuario(
                email,
                password
            );

        if (result.success) {

            alert("Acesso realizado!");

            window.location.href =
                "minhas-ocorrencias.html";

        } else {

            alert(
                "Erro: " + result.error
            );
        }
    }
); 
}

const formularioOcorrencia =
    document.getElementById("form-cadastro-ocorrencia");

if(formularioOcorrencia){
    formularioOcorrencia.addEventListener(
    "submit",
    async (event) => {
        
        event.preventDefault();
        const button = document.getElementById("btn-cadastrar");
        button.disabled = true;
        const categoria = document.getElementById("Categoria");
        const descricao = document.getElementById("Descricao");
        const localizacao = document.getElementById("Localizacao");
        const {
            data: { user },
        } = await cliente.auth.getUser()
        const user_id = user?.id;
        const id = await cliente.from('ocorrencias').select('*');
        const idProtocolo = id.data.length + 1;
        const protocolo = `OC-${new Date().toISOString().slice(0,10).replace(/-/g,'')}-${String(idProtocolo).padStart(6, '0')}`;
        const { data, error } = await cliente.from('ocorrencias').insert([
            {
                protocolo: protocolo,
                categoria: categoria.value,
                descricao: descricao.value,
                localizacao: localizacao.value,
                user_id: user_id
            },
            
            ]).select();
            
        if (error) {

            alert("Erro ao cadastrar ocorrência!");
            button.disabled = false;

        } else {
            
            categoria.value = "";
            descricao.value = "";
            localizacao.value = "";
            alert("Ocorrência cadastrada com sucesso! protocolo: " + protocolo);
            window.location.href = "minhas-ocorrencias.html";

            
        } 
    }
    );
}

const ocorrenciaslista = document.getElementById("ocorrencia-lista");
if(ocorrenciaslista){
    window.addEventListener("load", async () => {
        const {
            data: { user },
        } = await cliente.auth.getUser()
        const user_id = user?.id;
        const { data, error} = await cliente.from('ocorrencias').select('*').eq('user_id', user_id);
        if (error) {
            console.error("Erro ao carregar ocorrências:", error);
            return;
        }  else {
        for (let i = 0; i < data.length; i++) {
            const protocolo = data[i].protocolo;
            const categoria = data[i].categoria;
            const descricao = data[i].descricao;
            const localizacao = data[i].localizacao;
            const dataCriacao = new Date(data[i].created_at).toLocaleString();
            const status = data[i].status;
            const ultimaMensagem = data[i].ultima_mensagem;
            const dataAgendamento = data[i].data_agendamento ? new Date(data[i].data_agendamento).toLocaleDateString('pt-BR') : null;
            const dataEncerrado = data[i].data_finalizado ? new Date(data[i].data_finalizado).toLocaleDateString('pt-BR') : null;
            let dataRegistrada = dataAgendamento || 'Sem data registrada';
            let dataOcorrencia = 'Data do Agendamento';
            if (dataEncerrado != null) {
                dataOcorrencia = 'Data do Encerramento';
                dataRegistrada = dataEncerrado;
            }

            

            const ocorrenciaItem = document.createElement("div");
            ocorrenciaItem.classList.add("ocorrencia-item");
            ocorrenciaItem.innerHTML = `
                <h3>${protocolo}</h3>
                <p><strong>Categoria:</strong> ${categoria}</p>
                <p><strong>Descrição:</strong> ${descricao}</p>
                <p><strong>Localização:</strong> ${localizacao}</p>
                <p><strong>Data de Criação:</strong> ${dataCriacao}</p>
                <p><strong>Status:</strong> ${status}</p>
                <p><strong>${dataOcorrencia}:</strong> ${dataRegistrada}</p>
                <p><strong>Última Mensagem:</strong> ${ultimaMensagem}</p>
                <button id="atualizarStatus" class="atualizarStatus" data-id="${data[i].id}" data-status="${status}">Simular Alteração de Status</button>
            `;

            ocorrenciaslista.appendChild(ocorrenciaItem);
            }
        }
    }
);
}

document.addEventListener(
    "click",
    async (event) => {

    if (
        event.target.classList.contains(
            "atualizarStatus"
        ) 
    ) {
        if (event.target.dataset.status === "Resolvida") {
            alert("Essa ocorrência já está resolvida!");
            return;
        }
        
    
 
        const dialog = document.getElementById("janelaStatus");
        const id = event.target.dataset.id;
        const status = event.target.dataset.status;

        dialog.dataset.id = id;
        dialog.dataset.status = status;

        const emAndamento = dialog.querySelector("#emAndamento");
        const agendada = dialog.querySelector("#agendada");
        const resolvida = dialog.querySelector("#resolvida");
        const option = dialog.querySelector("#novoStatus");
        const dataAgendamento = dialog.querySelector("#dataAgendamento");

        switch (status) {
            case "Em aberto":
                option.value = "Agendada";
                dataAgendamento.required = true;

                emAndamento.disabled = true;
                resolvida.disabled = true;
                break;
            case "Agendada":
                option.value = "Em Andamento";
                emAndamento.disabled = false;
                resolvida.disabled = true;
                break;
            case "Em Andamento":
                option.value = "Resolvida";
                agendada.disabled = false;
                resolvida.disabled = false;
                break;
        }

        dialog.showModal();
    }
});

const formStatus =
document.getElementById("formStatus");

if(formStatus){

    formStatus.addEventListener(
        "submit",
        async (event) => {

        event.preventDefault();

        const dialog =
            document.getElementById(
                "janelaStatus"
            );

        const id =
            dialog.dataset.id;
        const status = dialog.dataset.status;
       

        const botao =
            document.getElementById(
                "btnAtualizarStatus"
            );

        botao.disabled = true;

        const {
            data: { user },
        } = await cliente.auth.getUser();

        const user_id = user?.id;
        
        const novoStatus =
            document.getElementById(
                "novoStatus"
            );

        const novaMensagem =
            document.getElementById(
                "novaMensagem"
            );
        const dataAgendamento =
            document.getElementById(
                "dataAgendamento"
            );
        const { error } =
            await cliente
            .from('ocorrencias')
            .update({
                status:
                    novoStatus.value,

                ultima_mensagem:
                    novaMensagem.value,
                data_agendamento:
                    dataAgendamento.value,
                data_finalizado:
                    status === "Em Andamento" && novoStatus.value === "Resolvida" ? new Date().toLocaleString('sv') : null
            })
            .eq('user_id', user_id)
            .eq('id', id);

        if (error) {

            console.log(error);

            alert(
                "Erro ao atualizar status!"
            );

            botao.disabled = false;

        } else {

            alert(
                "Status atualizado!"
            );

            dialog.close();

            location.reload();
        }
    });
}

const cards = document.getElementById("cards");

if(cards){
    window.addEventListener("load", async () => {
        const { data, error } = await cliente.from('ocorrencias').select('*');
        if (error) {
            console.error("Erro ao carregar ocorrências:", error);
            return;
        } else {
            const total = data.length;
            const pendentes = data.filter(ocorrencia => ocorrencia.status === 'Em aberto').length;
            const agendadas = data.filter(ocorrencia => ocorrencia.status === 'Agendada').length;
            const emAndamento = data.filter(ocorrencia => ocorrencia.status === 'Em Andamento').length;
            const resolvidas = data.filter(ocorrencia => ocorrencia.status === 'Resolvida').length;
            const percentual = resolvidas / total * 100 || 0;
            document.getElementById("Total").textContent = total;
            document.getElementById("emAberto").textContent = pendentes;
            document.getElementById("Agendadas").textContent = agendadas;
            document.getElementById("emAndamento").textContent = emAndamento;
            document.getElementById("Solucionadas").textContent = resolvidas;
            document.getElementById("progresso").textContent = `${percentual.toFixed(2)}%`;
            document.getElementById("barraProgresso").style.width = `${percentual}%`;
        }
    }
);}