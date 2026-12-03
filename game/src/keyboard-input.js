/**
 * createKeyboard is what this file is for: it tracks which keys are held and exposes a small
 * readable state the race engine and cars query each frame.
 */

export function createKeyboard() {
  const keys = { up: false, down: false, left: false, right: false, space: false, enter: false, r: false };
  const pressed = { enter: false, r: false };

  function setKey(code, value) {
    switch (code) {
      case 'ArrowUp': case 'KeyW': keys.up = value; break;
      case 'ArrowDown': case 'KeyS': keys.down = value; break;
      case 'ArrowLeft': case 'KeyA': keys.left = value; break;
      case 'ArrowRight': case 'KeyD': keys.right = value; break;
      case 'Space': keys.space = value; break;
      case 'Enter': if (value && !keys.enter) pressed.enter = true; keys.enter = value; break;
      case 'KeyR': if (value && !keys.r) pressed.r = true; keys.r = value; break;
    }
  }

  const downHandler = (e) => {
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault();
    setKey(e.code, true);
  };
  const upHandler = (e) => setKey(e.code, false);

  function attach() {
    window.addEventListener('keydown', downHandler);
    window.addEventListener('keyup', upHandler);
  }
  function detach() {
    window.removeEventListener('keydown', downHandler);
    window.removeEventListener('keyup', upHandler);
  }
  function consumePressed(name) {
    const v = pressed[name];
    pressed[name] = false;
    return v;
  }

  return { keys, attach, detach, consumePressed };
}