// In LIKE, % and _ are wildcards. A backslash in front makes them normal characters,
// so searching "50%" really looks for "50%".
function escapeLike(text) {
  return text.replace(/[\\%_]/g, '\\$&');
}

module.exports = escapeLike;
