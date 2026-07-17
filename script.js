/*==========================================
  MEU BUSCADOR
  script.js
==========================================*/

let banco = [
    {
        titulo: "Clima PRO",
        descricao: "Aplicativo de previsão do tempo.",
        categoria: "Apps",
        url: "#",
        palavras: "tempo chuva previsão meteorologia",
        icone: "🌤️"
    },
    {
        titulo: "Rádio Online",
        descricao: "Ouça rádios do Brasil.",
        categoria: "Apps",
        url: "#",
        palavras: "rádio música fm",
        icone: "📻"
    },
    {
        titulo: "Manual HTML",
        descricao: "Curso completo HTML.",
        categoria: "Documentos",
        url: "#",
        palavras: "html css javascript",
        icone: "📄"
    },
    {
        titulo: "GitHub",
        descricao: "Hospedagem de projetos.",
        categoria: "Sites",
        url: "https://github.com",
        palavras: "git programação código",
        icone: "🌐"
    },
    {
        titulo: "Minhas Notas",
        descricao: "Anotações pessoais.",
        categoria: "Notas",
        url: "#",
        palavras: "texto lembretes",
        icone: "📝"
    }
];

let resultados = [...banco];

const pesquisa = document.getElementById("pesquisa");
const lista = document.getElementById("resultados");
const contador = document.getElementById("contador");
const temaBtn = document.getElementById("temaBtn");
const historicoLista = document.getElementById("historico");
const favoritosDiv = document.getElementById("favoritos");

let categoriaAtual = "Todos";

/*=========================
    TEMA
=========================*/

if(localStorage.getItem("tema") === "dark"){
    document.body.classList.add("dark");
    temaBtn.textContent="☀️";
}

temaBtn.onclick=()=>{

    document.body.classList.toggle("dark");

    if(document.body.classList.contains("dark")){
        localStorage.setItem("tema","dark");
        temaBtn.textContent="☀️";
    }else{
        localStorage.setItem("tema","light");
        temaBtn.textContent="🌙";
    }

};

/*=========================
    HISTÓRICO
=========================*/

let historico = JSON.parse(localStorage.getItem("historico")) || [];

function salvarHistorico(texto){

    if(!texto.trim()) return;

    historico = historico.filter(i=>i!==texto);

    historico.unshift(texto);

    historico=historico.slice(0,10);

    localStorage.setItem("historico",JSON.stringify(historico));

    mostrarHistorico();

}

function mostrarHistorico(){

    historicoLista.innerHTML="";

    if(historico.length===0){

        historicoLista.innerHTML="<li>Nenhuma pesquisa.</li>";
        return;

    }

    historico.forEach(item=>{

        const li=document.createElement("li");

        li.textContent=item;

        li.onclick=()=>{

            pesquisa.value=item;
            pesquisar();

        };

        historicoLista.appendChild(li);

    });

}

mostrarHistorico();

document.getElementById("limparHistorico").onclick=()=>{

    historico=[];

    localStorage.removeItem("historico");

    mostrarHistorico();

};

/*=========================
 FAVORITOS
=========================*/

let favoritos = JSON.parse(localStorage.getItem("favoritos")) || [];

function salvarFavoritos(){

    localStorage.setItem("favoritos",JSON.stringify(favoritos));

    mostrarFavoritos();

}

function mostrarFavoritos(){

    favoritosDiv.innerHTML="";

    if(favoritos.length===0){

        favoritosDiv.innerHTML="Nenhum favorito.";

        return;

    }

    favoritos.forEach(item=>{

        const b=document.createElement("button");

        b.textContent=item.titulo;

        b.onclick=()=>window.open(item.url,"_blank");

        favoritosDiv.appendChild(b);

    });

}

mostrarFavoritos();

/*=========================
 FILTROS
=========================*/

document.querySelectorAll(".categoria").forEach(botao=>{

    botao.onclick=()=>{

        document.querySelector(".categoria.ativa")
        .classList.remove("ativa");

        botao.classList.add("ativa");

        categoriaAtual=botao.dataset.cat;

        pesquisar();

    };

});

/*=========================
 PESQUISA
=========================*/

pesquisa.addEventListener("input",pesquisar);

document
.getElementById("buscar")
.onclick=pesquisar;

function pesquisar(){

    let texto=pesquisa.value.toLowerCase().trim();

    if(texto)
        salvarHistorico(texto);

    resultados=banco.filter(item=>{

        let okCategoria =
        categoriaAtual==="Todos"
        ||
        item.categoria===categoriaAtual;

        let okTexto=

        item.titulo.toLowerCase().includes(texto)

        ||

        item.descricao.toLowerCase().includes(texto)

        ||

        item.palavras.toLowerCase().includes(texto);

        return okCategoria && okTexto;

    });

    desenhar(texto);

}

/*=========================
 DESTACA TEXTO
=========================*/

function destacar(texto,procura){

    if(!procura) return texto;

    let reg=new RegExp("(" + procura + ")","gi");

    return texto.replace(reg,"<mark>$1</mark>");

}

/*=========================
 DESENHA RESULTADOS
=========================*/

function desenhar(procura){

    lista.innerHTML="";

    contador.textContent=resultados.length+" resultado(s)";

    if(resultados.length===0){

        lista.innerHTML=`
        <div class="vazio">
        Nenhum resultado encontrado.
        </div>`;

        return;

    }

    resultados.forEach(item=>{

        let card=document.createElement("article");

        card.className="resultado";

        card.innerHTML=`

        <div class="icone">

        ${item.icone}

        </div>

        <div class="conteudo">

        <h2>

        ${destacar(item.titulo,procura)}

        </h2>

        <p>

        ${destacar(item.descricao,procura)}

        </p>

        <div class="tags">

        <span class="categoriaTag">

        ${item.categoria}

        </span>

        </div>

        </div>

        <div class="acoes">

        <button class="abrir">

        Abrir

        </button>

        <button class="fav">

        ⭐

        </button>

        </div>

        `;

        card.querySelector(".abrir")
        .onclick=()=>{

            window.open(item.url,"_blank");

        };

        card.querySelector(".fav")
        .onclick=()=>{

            if(
                !favoritos.find(f=>f.titulo===item.titulo)
            ){

                favoritos.push(item);

                salvarFavoritos();

            }

        };

        lista.appendChild(card);

    });

}

/*=========================
 CARREGAR JSON
=========================*/

async function carregarJSON(){

    try{

        const resposta=await fetch("dados.json");

        if(resposta.ok){

            banco=await resposta.json();

            resultados=[...banco];

            desenhar("");

        }

    }catch(e){

        console.log("Usando dados internos.");

        desenhar("");

    }

}

carregarJSON();

/*=========================
 SERVICE WORKER
=========================*/

if("serviceWorker" in navigator){

window.addEventListener("load",()=>{

navigator.serviceWorker.register("service-worker.js");

});

}