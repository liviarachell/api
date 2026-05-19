//Sistema A

async function buscarEDisparar(){
    const inputOriginal = document.getElementById('cepInput').value;
    const status = document.getElementById('statusSistemaA');

    //Limpando input do cep
    const cep = inputOriginal.replace(/\D/g, '');

    //Validação do CEP
    if(cep.length !== 8){
        status.innerText =" Erro: o CEP deve conter exatamente 8 numeros.";
        return;
    }

    status.innerText = "Consultando ViaCEP...";

    try{ 
        //Link ViaCEP
        const url= `https://viacep.com.br/ws/${cep}/json/`;
        const response = await fetch(url);
        const dadosCep = await response.json();

        //Validação de dados
        if (dadosCep.erro === "true" || dadosCep.erro === true){
            status.innerText = "Erro CEP não existe na base.";
            return;
        }

        status.innerText = "Endereço encontrado! Disparando Webhook...";

        //Payload: o que será enviadoao sistema B
        const PayloadWebhook = {
            envento: "Cliente.Evento.Atualizado",
            timestamp: new Date().toISOString(),
            dados: {
                logradouro: dadosCep.logradouro || "Não informado",
                bairro: dadosCep.bairro || "Não informado",
                cidade: dadosCep.cidade || "Não informado",
                uf: dadosCep.uf
            }
        };

        //Evento que conecta o sistema A ao B
        const eventoWebhook = new CustomEvent('webhook_endpoint', { detail: PayloadWebhook });

        //Timeout aplicado
        setTimeout(() => {
            window.dispatchEvent(eventoWebhook);
            status.innerText = "Sucesso! Webhook disparado para o Sistema B.";
        }, 1000);
        
    } catch (erro) {
        status.innerText = "Erro critico de rede ou API fora do ar.";
        console.error(erro);
    }
}

//Sistema B
//Janela de escuta do sistema B para receber o webhook
window.addEventListener('webhook_endpoint', (event) => {
    const payloadRecebido = event.detail;

    console.log("Webhook recebido no Sistema B:", payloadRecebido);
    
    //Constante para puxar o id da tag pre do html
    const detalhesCep = document.getElementById('logWebHook');
    
    //Processar e exibir os dados recebidos
    detalhesCep.innerText = JSON.stringify(payloadRecebido, null, 2);
    
});