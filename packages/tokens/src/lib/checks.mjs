/*
 * A collector for the value scripts' checks. Every script records its rules here; the build prints them and exits 1
 * if any failed. A rule that is only written down is forgotten; a rule recorded here fails the build.
 */
export function createChecks() {
  const rows = [];
  return {
    rows,
    /** Record one rule. `ok` decides; `detail` is what a person reads in the report. */
    expect(group, what, ok, detail = '') {
      rows.push({ group, what, ok: Boolean(ok), detail });
    },
    get failed() {
      return rows.filter((r) => !r.ok);
    },
  };
}
