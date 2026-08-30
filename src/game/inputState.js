export const input = { left: false, right: false, down: false, jump: false, interact: false, up: false, swing: false };

export function resetInput() {
  Object.keys(input).forEach(key => { input[key] = false; });
}
