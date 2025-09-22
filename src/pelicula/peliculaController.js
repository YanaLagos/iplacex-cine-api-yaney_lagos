import { ObjectId } from 'mongodb'
import client from '../common/db.js'
import { Pelicula } from './pelicula.js'

export const peliculaCollection = client.db('cine-db').collection('peliculas')

async function handleInsertPeliculaRequest(req, res) {
  let data = req.body;

  if (!data.nombre || !data.generos || !data.anioEstreno) {
    return res.status(400).send({ mensaje: "Faltan campos requeridos" });
  }

  let pelicula = Pelicula
  pelicula.nombre = data.nombre
  pelicula.generos = data.generos
  pelicula.anioEstreno = data.anioEstreno

  await peliculaCollection.insertOne(pelicula)
    .then((data) => { 
      if (data.insertedId) {
        return res.status(201).send({ mensaje: "Película agregada correctamente", pelicula });
      } else {
        return res.status(500).send({ mensaje: "No se pudo agregar la película" });
      }
    })
    .catch((e) => { 
      console.error("Error al insertar película:", e);
      return res.status(500).send({ mensaje: "Error al agregar la película" });
    });
}

async function handleGetPeliculasRequest(req, res) {
  await peliculaCollection.find({}).toArray()
    .then((data) => {
      if (data.length > 0) {
        return res.status(200).send(data);
      } else {
        return res.status(404).send({ mensaje: "No se encontraron películas" });
      }
    })
    .catch((e) => {
      return res.status(500).send({ mensaje: "Error al obtener las películas", e });
    });
}

async function handleGetPeliculaByIdRequest(req, res) {
  let id = req.params.id

  try {
    let oid =  ObjectId.createFromHexString(id)
    await peliculaCollection.findOne({ _id: oid })
    .then((data) => {
      if(data){
        return res.status(200).send({ mensaje: "Película encontrada", data });
      } else {
        return res.status(404).send({ error: "Película no encontrada" });
      }
    })
    .catch((e) => {
      return res.status(500).send({ error: "Error al actualizar la película" })
    })

  } catch (e) {
    return res.status(400).send({ error: "Id mal formado" })
  }
}

async function handleUpdatePeliculaByIdRequest(req, res) {
  let id = req.params.id
  let pelicula = req.body;

  try{
    let oid = ObjectId.createFromHexString(id)

    let query = { $set: pelicula }

    await peliculaCollection.updateOne({ _id: oid }, query)
    .then((data) => { return res.status(200).send({mensaje: "Película actualizada correctamente", data}) })
    .catch((e) => { return res.status(500).send({ error: "Película no encontrada"}) })
    
  }catch(e){
    return res.status(400).send('Id mal formado')
  }
}
async function handleDeletePeliculaByIdRequest(req, res) {
  let id = req.params.id

  try{
    let oid = ObjectId.createFromHexString(id)

    await peliculaCollection.deleteOne({ _id: oid })
    .then((data) => { return res.status(200).send({mensaje: "Película eliminada correctamente", data}) })
    .catch((e) => { return res.status(500).send({ error: "Error al eliminar la película" }) }) 

  }catch(e){
    return res.status(400).send("Id mal formado")
  }
} 

export default {
  handleInsertPeliculaRequest,
  handleGetPeliculasRequest,
  handleGetPeliculaByIdRequest,
  handleUpdatePeliculaByIdRequest,
  handleDeletePeliculaByIdRequest
}