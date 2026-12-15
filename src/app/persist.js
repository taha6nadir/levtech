// Sauvegarde locale pour le TP. Ne jamais utiliser de vrais mots de passe.
function read(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Le navigateur peut refuser le stockage.
  }
}

function accountKey(state) {
  if (state.auth.user?.id) {
    return 'user:' + state.auth.user.id;
  }
  return 'guest';
}

// Charger les données avant la création du store.
export function loadPersistedState() {
  const state = {};
  const users = read('levtech:users', null);
  const session = read('levtech:session', null);

  if (Array.isArray(users)) {
    state.users = { users };
    if (session) {
      const user = users.find(u => u.id === session.id && u.isActive);
      if (user) {
        const profile = { ...user };
        delete profile.password;
        state.auth = { user: profile };
      }
    }
  }

  const key = accountKey({ auth: state.auth || {} });
  let oldCart = [];
  if (key === 'guest') {
    oldCart = read('cart', []);
  }
  state.cart = { items: read('levtech:cart:' + key, oldCart) };
  state.favorites = { items: read('levtech:favorites:' + key, []) };

  const catalog = read('vantaspec:catalog', null);
  if (catalog && Array.isArray(catalog.created) &&
      Array.isArray(catalog.deleted) && catalog.edits) {
    state.catalog = catalog;
  }
  return state;
}

// Fusionner le panier invité avec celui du client lors de sa connexion.
function mergeCarts(customerCart, guestCart) {
  const merged = customerCart.map(item => ({ ...item }));
  for (const item of guestCart) {
    const found = merged.find(i => i.productId === item.productId);
    if (found) {
      found.quantity += item.quantity;
      if (found.stock != null) {
        found.quantity = Math.min(found.quantity, found.stock);
      }
    } else {
      merged.push(item);
    }
  }
  return merged;
}

function save(state, owner) {
  write('levtech:users', state.users.users);
  let session = null;
  if (state.auth.user) {
    session = { id: state.auth.user.id };
  }
  write('levtech:session', session);
  write('vantaspec:catalog', state.catalog);
  write('levtech:category-overrides', state.categories.overrides);
  write('levtech:cart:' + owner, state.cart.items);
  write('levtech:favorites:' + owner, state.favorites.items);
}

// subscribe est exécuté après les changements du store.
export function persistState(store) {
  let previous = store.getState();
  let owner = accountKey(previous);
  let switching = false;
  save(previous, owner);

  store.subscribe(() => {
    // Les deux dispatch ci-dessous déclenchent aussi subscribe.
    if (switching) return;

    let state = store.getState();
    const nextOwner = accountKey(state);

    if (nextOwner !== owner) {
      write('levtech:cart:' + owner, previous.cart.items);
      write('levtech:favorites:' + owner, previous.favorites.items);

      let guestCart = [];
      if (owner === 'guest' && state.auth.user?.role === 'customer') {
        guestCart = previous.cart.items;
      }

      const nextCart = read('levtech:cart:' + nextOwner, []);
      const merged = mergeCarts(nextCart, guestCart);
      owner = nextOwner;
      switching = true;
      try {
        store.dispatch({ type: 'cart/replaceItems', payload: merged });
        store.dispatch({
          type: 'favorites/replaceItems',
          payload: read('levtech:favorites:' + owner, [])
        });
        if (guestCart.length > 0) {
          write('levtech:cart:guest', []);
        }
      } finally {
        switching = false;
      }
      state = store.getState();
    }

    // Inutile de sauvegarder à chaque chargement de produits.
    if (state.auth !== previous.auth ||
        state.users !== previous.users ||
        state.cart !== previous.cart ||
        state.favorites !== previous.favorites ||
        state.catalog !== previous.catalog ||
        state.categories.overrides !== previous.categories.overrides) {
      save(state, owner);
    }
    previous = state;
  });
}
