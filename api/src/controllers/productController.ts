import type { Request, Response } from 'express'
import { HttpError } from '../errors'
import {
  createProduct,
  listActiveProducts,
  updateProduct,
} from '../services/productService'
import { isValidUuid } from '../validators/common'
import {
  validateCreateProduct,
  validateUpdateProduct,
} from '../validators/productValidator'

export async function getProducts(req: Request, res: Response): Promise<void> {
  const rawCooperativeId = req.query.cooperativeId

  if (rawCooperativeId !== undefined) {
    if (!isValidUuid(rawCooperativeId)) {
      throw new HttpError(400, 'Identificador de cooperativa inválido')
    }

    const products = await listActiveProducts(rawCooperativeId.trim())
    res.status(200).json({ products })
    return
  }

  const products = await listActiveProducts()
  res.status(200).json({ products })
}

export async function postProduct(req: Request, res: Response): Promise<void> {
  const cooperativeId = req.user?.cooperativeId
  if (!cooperativeId) {
    throw new HttpError(403, 'No tenés permisos para realizar esta acción')
  }

  const input = validateCreateProduct(req.body)
  const product = await createProduct(cooperativeId, input)
  res.status(201).json({ product })
}

export async function patchProduct(req: Request, res: Response): Promise<void> {
  const cooperativeId = req.user?.cooperativeId
  if (!cooperativeId) {
    throw new HttpError(403, 'No tenés permisos para realizar esta acción')
  }

  const productId = req.params.id
  if (!isValidUuid(productId)) {
    throw new HttpError(404, 'Recurso no encontrado')
  }

  const input = validateUpdateProduct(req.body)
  const product = await updateProduct(productId.trim(), cooperativeId, input)
  res.status(200).json({ product })
}
