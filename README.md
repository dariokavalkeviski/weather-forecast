# 🌤️ Céu Aberto · Previsão do Tempo

Aplicação web moderna e dinâmica de previsão do tempo: clima atual, previsão por hora
e para os próximos 7 dias, com visual que muda conforme o clima e a hora do dia.

**🔗 Demo:** https://dariokavalkeviski.github.io/weather-forecast/

## ✨ Destaques

- 🎨 **Tema dinâmico** — o céu de fundo muda conforme o clima (sol, chuva, neve, trovoada, neblina) e o período do dia (com estrelas à noite)
- 📍 **Geolocalização** — detecta sua cidade automaticamente ao abrir
- 🔎 **Busca com autocomplete** — sugestões de cidades do mundo todo enquanto você digita (navegável pelo teclado)
- ⏰ **Previsão por hora** — próximas 24 horas com probabilidade de chuva
- 📅 **Previsão de 7 dias** — com barras de faixa de temperatura
- 💨 **Detalhes completos** — umidade, vento, índice UV, pressão, precipitação, nascer e pôr do sol
- 📱 **Responsivo** — funciona bem no celular e no desktop
- ♿ **Acessível** — suporte a teclado e `prefers-reduced-motion`

## 🔧 Tecnologias

- HTML5, CSS3 e JavaScript puro (ES2020+) — sem frameworks e sem build
- [Open-Meteo](https://open-meteo.com/) — dados de clima e geocodificação, **gratuita e sem chave de API**
- [BigDataCloud](https://www.bigdatacloud.com/free-api/free-reverse-geocode-to-city-api) — geocodificação reversa (também sem chave)

## 🚀 Como rodar localmente

Não precisa de chave de API nem de instalação. Basta servir os arquivos estáticos:

```bash
git clone https://github.com/dariokavalkeviski/weather-forecast.git
cd weather-forecast
python3 -m http.server 8000
# abra http://localhost:8000
```

Ou simplesmente abra o `index.html` no navegador.

## 🧙 Autor

Feito por Dario, o Programador Poeta.
