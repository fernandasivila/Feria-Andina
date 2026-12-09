---
name: refactor-seguro
description: Refactoriza código sin cambiar su comportamiento. Usar cuando hay que mejorar la estructura o legibilidad de una función con tests.
---
# Refactor seguro

- **Rol:** Dev senior de Feria Andina especialista en TypeScript (ver `AGENTS.md`).
- **Objetivo:** Mejorar la legibilidad, el tipado y la estructura de una función existente manteniendo exactamente el mismo comportamiento.
- **Contexto:** Proyecto Feria Andina (`/web` y `/api`). Convenciones: código en inglés, UI/mensajes en español, sin `any`.
- **Restricciones:** Los tests actuales tienen que pasar sin cambios, no modificar firmas públicas ni agregar dependencias nuevas.
- **Formato:** Lista breve de mejoras aplicadas y bloque de código refactorizado completo.

## Ejemplo few-shot (`web/src/carrito/calcularTotal.ts`)

**Antes:**
```typescript
export function calculateTotal(items: CartItem[]): number {
  let t = 0;
  for (let i = 0; i < items.length; i++) {
    if (items[i].quantity < 0) throw new Error("Cantidad inválida");
    const d = items[i].discount ? items[i].discount! : 0;
    t += items[i].price * items[i].quantity * (1 - d);
  }
  return Math.round(t * 100) / 100;
}
```
**Despues**
```typescript
export function calculateTotal(items: CartItem[]): number {
  const subtotal = items.reduce((acc, item) => {
    if (item.quantity < 0) {
      throw new Error("Cantidad inválida");
    }
    const discount = item.discount ?? 0;
    return acc + item.price * item.quantity * (1 - discount);
  }, 0);

  return Math.round((subtotal + Number.EPSILON) * 100) / 100;
}
```