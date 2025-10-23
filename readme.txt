app is build with nodejs, mysql and docker

app is build with the below docker version

  Docker version 28.5.1, build e180ab8

pull the code from link

go to contest_participation_system dir and open terminal and run the below cmd

  docker compose up --build

contest_mysql and contest_app container should be up and running

in a new terminal run the below cmd to populate test data

  docker exec contest_app npm run load-data

run the below cmd to reset and db(if needed)

  docker exec contest_app npm run reset-db

added prettier packege to format the code and make it readable

  docker exec contest_app npm run format

refer to api_documentation.txt for api documentation