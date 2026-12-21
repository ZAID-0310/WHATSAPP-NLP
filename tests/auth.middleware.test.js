import assert from 'node:assert/strict';
import { test } from 'node:test';
import { authorizeRoles } from '../src/middlewares/auth.middleware.js';

function authorize(role) {
  let nextCalled = false;
  let statusCode;
  let responseBody;

  const response = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(body) {
      responseBody = body;
      return this;
    }
  };

  authorizeRoles(['marketing', 'administrador'])(
    { user: { role } },
    response,
    () => {
      nextCalled = true;
    }
  );

  return { nextCalled, statusCode, responseBody };
}

test('allows Laravel role objects with an administrator name', () => {
  const result = authorize({ id_rol: 1, nombre: 'Administrador' });

  assert.equal(result.nextCalled, true);
  assert.equal(result.statusCode, undefined);
});

test('continues to reject roles without WhatsApp access', () => {
  const result = authorize('cliente');

  assert.equal(result.nextCalled, false);
  assert.equal(result.statusCode, 403);
  assert.equal(result.responseBody.message, 'Permisos insuficientes');
});
