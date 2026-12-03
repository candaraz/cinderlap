// Keyboard input: arrows and WASD, brake, handbrake.
export const KEYBOARD_INPUT_NAME = 'CINDERLAP keyboard input';

export function createKeyboard() {
  const keys = {};
  window.addEventListener('keydown', (e) => { keys[e.key.toLowerCase()] = true; if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(e.key.toLowerCase())) e.preventDefault(); });
  window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
  return {
    isDown(k) { return !!keys[k.toLowerCase()]; },
    input() {
      return {
        throttle: this.isDown('arrowup') || this.isDown('w'),
        brake: this.isDown('arrowdown') || this.isDown('s'),
        left: this.isDown('arrowleft') || this.isDown('a'),
        right: this.isDown('arrowright') || this.isDown('d'),
        handbrake: this.isDown(' '),
      };
    }
  };
}
