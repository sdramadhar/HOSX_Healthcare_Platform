export function createReport(name, format = "pdf") {
  const slug = name.toLowerCase().replaceAll(" ", "-");
  return {
    name,
    format,
    url: `/reports/${slug}.${format}`,
    generated_at: new Date().toISOString()
  };
}
