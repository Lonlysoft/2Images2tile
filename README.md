# O que é esse projeto?

esse foi um sub-projeto que eu por algum motivo fiz para fazer tilesets mais rápido.
<a href = "https://lonlysoft.github.io/2Images2tile">teste</a>

# Imagens do Projeto

<img src = "screenshots/img1.jpg" alt = "imagem_principal">
<img src = "screenshots/img3.jpg" alt = "imagem_editor">

O problema que já tinha sido resolvido para todo mundo, mas não para mim
-

um dos problemas que eu percebi enquanto eu fazia o Funky Pack era que muitas das minhas tilesets que eu queria fazer iriam demorar para ficarem prontas se eu quisesse fazer digitando numero por número. Então veio a ideia de fazer um programa que criasse esses tilesets de forma mais automática a partir de algo que eu tenho mais controle. Como Imagens.

Por que eu fiz isso ao invés de usar o tiled ou qualquer outro app/software que monta os tilesets de uma forma normal?
-

A Resposta é bem mais simples: Eu não tenho como fazer isso no celular. O tiled não existe para celulares então exportar uma matiz se torna praticamente impossivel, sendo as únicas opições escrever manualmente ou programar o seu proprio projetinho pra automatizar as paradas.

# como usar?

2Images2tile
-
1. tenha em mãos as imagens: paleta de cor na ordem desejada, imagem do layout do mapa contendo todas as cores da paleta
2. coloque as imagens no espaço designado
3. escolha se a imagem é pra ser do tipo relevo, tileset de chão ou uma camada do mapa
4. clique em criar mapa e espere até o que botão de baixar esteja visível e disponível
5. baixe o mapa

Level editor
-
Criar um novo mapa:
-
1. insira nos campos o tipo de mapa, sua altura e largura
2. coloque a imagem dos gráficos do seu tileset e qual o tamanho de cada tile.
3. clique em criar mapa.

Carregar um mapa existente:
-
1. escolha se o mapa é chunked ou normal
2. insira no campo de envio de arquivo o arquivo json ou zip respectivamente para mapas normais ou chunked
3. coloque a imagem dos gráficos do seu tileset e qual o tamanho de cada tile.
4. clique em criar mapa


# Histórico

Versão Grotesca pré-Magical Sewer.
-

Já na época do magical sewer eu percebi que não era muito legal escrever e digitar matrizes grandes número por número pra fazer um mapa de jogo. Logo eu criei um software com esse mesmo intuito. entretanto ele não tinha tanta lógica.

- cores não tinham que ser colocadas manualmente em um if else bastante longo e isso não eras nem um pouco automatizando.
- A matriz resultante era uma matriz de strings que tinham informações de tudo do jogo. isso dava limitações de quão alto as colisões poderiam ser.
- A forma de executar o programa também não era pra das melhores. você teria que ter acesso ao console e tinha que rodar o seguinte snippet de código lá:
```
goEdit();
for(let i = 0; i < 80; i++){
	document.write("["+level[i]+"], ");
}


tweakColide();
openShadows();
for(let i = 0; i < 80; i++){
	document.write("["+colision[i]+"],");
}

goRelevo();
for(let i = 0; i < 80; i++){
	document.write(colision[i]+", \n");
}
```
 - essa gambiarra era chamada de ```hot_wiring.js``` e era de uma época que eu era burro e não sabia como resolver problemas de event listening no JS. A função era chamada na tag de script, mas nunca executada efetivamente. Obviamente isso foi feito devido a urgência de fazer qualquer coisa para continuar focado com o código do magical sewer, basicamente dizendo: isso não é um projeto principal eu não ligo é só dois for loops e pronto.
 

versão 1.0 de hoje em dia
-

após eu focar no funky pack eu tava mais vacinado contra event listeners e decidi voltar para fazer o mapa de forma mais automatizada, bonita, com uma interface gráfica, mais opções de envio e até fazer scripts dos npcs
- agora o mapa é dividido em múltiplos tilesets com matrizes para colisão, gráficos, objetos de cenário, npcs, gatilhos, itens e espaço de teleporte para outros mapas.
- por conta disso era necessário um sistema robusto que não dependesse de cores constantes, já que elas mudam de acordo com o contexto.
- essa preocupação me fez lembrar que as vezes no jogo eu utilizava numeros para tirar uma string de um array na posição do número e utilizar ela em um objeto.
- o metodo atual se baseia em pegar duas imagens e comparar os pixels da segunda com a primeira para gerar uma matriz. É quase como se fosse uma tabela hash só que sem as operações malucas de cálculo de colisão.
- o arquivo gerado é do tipo JSON. que acredite ou não, é util por conta do jogo ser realmente em javascript.
- As atualizações atuais constam agora um sistema de pré-visualização que faz com que você tenha uma noção de como o map vai ser desenhado.

versão 1.5
-

- Eu consegui me podar mais contra os event listeners. Aparentemente eu masterei os controles de toque (eu não exatamente masterei eles, mas agora não existe mais a disparidade antiga de você tocar e o toque registrar em uma coordenada longe
- Assim eu tenho a versão 1.5. Em que eu expandi para um horizonte mais interativo. O usuario agora poderá criar os próprios mapas do zero sem precisar colocar imagens. Alêm disso, houve o desenvolvimento de um algoritmo para automatizar o calculo do tileset de sombra (porém ainda não 100% testado) ele se baseia em pegar uma grid originalmente com só zeros e quando detectada uma elevação na tile de relevo ela aumenta a layer da coluna, fazendo com que a drawing order fique automatizada.

versão 1.6

- Criação e exclusão de layers foi implementada. alguns bugs ainda existem.
- Foi implementado um sistema de chunks com controles dedicados podendo se mover e expandir o mapa.
- possibilidade de importar e exportar zips (no caso de mapas chunkados)
- Em breve trabalharei na versão 1.7. que trará a possibilidade de implementar novas imagens de tilesets que poderão ser implementadas com tamanhos diferentes. Além disso, após os devidos testes o algoritmo de calculo de sobras será implementado no 2Image2Tile. o que trará uma nova camada de automação para o projeto

Conclusão
-

É bem interessante perceber que o fato de ter só um celular e um tablet de 2016 me fez fazer um projeto que é simples e talvez até batido, mas bem útil para eu automatizar assets. Mesmo que seja feito só pra mim.
