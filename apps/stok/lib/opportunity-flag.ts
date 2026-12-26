// Ürün fırsatları is on unless URUN_FIRSATLARI=kapali. Turning it off hides the screen and its entry points; the data
// stays, and the firm restrictions keep working wherever information could leave.
export const opportunitiesEnabled = () => process.env.URUN_FIRSATLARI !== "kapali";
