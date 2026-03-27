const defaultPasswords: Record<string, string> = {
  avery: "avery123",
  iris: "iris123",
  lin: "lin123",
  mika: "mika123"
};

function envPasswordFor(username: string) {
  const key = `STORYFLOW_PASSWORD_${username.toUpperCase()}`;
  return process.env[key];
}

export function verifyPassword(username: string, password: string) {
  const expected = envPasswordFor(username) ?? defaultPasswords[username];

  if (!expected) {
    return false;
  }

  return expected === password;
}

export function getDemoCredentials() {
  return [
    { username: "avery", password: "avery123", role: "admin" },
    { username: "iris", password: "iris123", role: "writer" },
    { username: "lin", password: "lin123", role: "artist" },
    { username: "mika", password: "mika123", role: "editor" }
  ];
}
