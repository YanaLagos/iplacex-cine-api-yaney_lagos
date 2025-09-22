import { ObjectId } from 'mongodb'
import client from '../common/db.js'
import { Actor } from './actor.js'
import { peliculaCollection } from '../pelicula/peliculaController.js' 

export const actorCollection = client.db('cine-db').collection('actores')

async function handleInsertActorRequest(req, res) {
  let data = req.body

  if (!data.idPelicula || !data.nombre || !data.edad || data.estaRetirado === undefined || !data.premios) {
    return res.status(400).send({ error: "Faltan campos requeridos" })
  }

  try {
    let oid = ObjectId.createFromHexString(data.idPelicula)

    let peliculaExiste = await peliculaCollection.findOne({ _id: oid })
      .then((data) => data)
      .catch((e) => null);

    if (!peliculaExiste) {
      return res.status(404).send({ mensaje: "La película asignada no existe en los registros" })
    }

  } catch (e) {
    return res.status(400).send({ error: "Id de película mal formado" })
  }

  let actor = Actor
  actor.idPelicula = data.idPelicula
  actor.nombre = data.nombre
  actor.edad = data.edad
  actor.estaRetirado = data.estaRetirado
  actor.premios = data.premios

  await actorCollection.insertOne(actor)
    .then((data) => { 
      return res.status(201).send({ mensaje: "Actor/Actriz agregado(a) correctamente", actor }) 
    })
    .catch((e) => { 
      console.error("Error al insertar actor:", e)
      return res.status(500).send({ error: "Error al agregar actor/actriz" })
    })
}

async function handleGetActoresRequest(req, res) {
  await actorCollection.find({}).toArray()
    .then((data) => {
      return res.status(200).send(data)
    })
    .catch((e) => {
      return res.status(500).send({ error: "Error al obtener actores", e })
    });
}

async function handleGetActorByIdRequest(req, res) {
  let id = req.params.id

  try {
    let oid = ObjectId.createFromHexString(id)

    await actorCollection.findOne({ _id: oid })
      .then((actor) => {
        return res.status(200).send(actor)
      })
      .catch((e) => {
        return res.status(500).send({ error: "Error al obtener actor/actriz" })
      });

  } catch (e) {
    return res.status(400).send({ error: "Id mal formado" })
  }
}

async function handleGetActoresByPeliculaIdRequest(req, res) {
  let idPelicula = req.params.pelicula

try {
    const actores = await actorCollection.find({ idPelicula: idPelicula }).toArray()

    if (actores.length === 0) {
      return res.status(404).send({ mensaje: "No se encontraron actores para esta película" });
    }
    return res.status(200).send(actores);

  } catch (e) {
    return res.status(500).send({ error: "Error al obtener actores" });
  }
}



export default {
  handleInsertActorRequest,
  handleGetActoresRequest,
  handleGetActorByIdRequest,
  handleGetActoresByPeliculaIdRequest
}
