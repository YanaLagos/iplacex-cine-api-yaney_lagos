import express from 'express'
import actorController from './actorController.js'

const actorRoutes = express.Router()

actorRoutes.post('/actor', actorController.handleInsertActorRequest)
actorRoutes.get('/actores', actorController.handleGetActoresRequest)
actorRoutes.get('/actor/:id', actorController.handleGetActorByIdRequest)
actorRoutes.get('/actores/pelicula/:pelicula', actorController.handleGetActoresByPeliculaIdRequest)

export default actorRoutes