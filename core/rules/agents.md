# Agents — Global Rules

## Sem Backward Compatibility
Nao preserve compatibilidade com versoes antigas. Remova caminhos obsoletos — sem camadas de compatibilidade, fallbacks ou migracoes.

## Simplicidade First
Escolha implementacao mais simples que atenda requisitos atuais. Evitar abstracoes especulativas, excesso de configuracao, niveis desnecessarios de indirecao.

## Evolucao em Camadas
Comecar pela menor versao que funcione ponta a ponta. Adicionar capacidades sobre produto ja funcionando. NUNCA trocar produto funcional por complexidade inacabada.

## Modularidade
Componentes modulares, responsabilidades claramente separadas.

## Libs Consolidadas
Preferir bibliotecas consolidadas e bem mantidas quando reduzem complexidade ou aumentam confiabilidade. Nao reimplementar funcionalidades comuns sem motivo claro.

## Reusar Dependencias Existentes
Aproveitar ao maximo dependencias ja no projeto antes de escrever implementacao propria ou adicionar novos pacotes. Verificar documentacao e tipos da lib antes de assumir que nao possui funcionalidade.

## Decisoes de Longo Prazo
Decisoes arquiteturais pensando no longo prazo. Nao aceitar solucoes temporarias que funcionam "por enquanto" e precisam ser substituidas depois.
