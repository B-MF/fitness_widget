export default async function handler(req, res) {
  const { endpoint } = req.query;

  const response = await fetch(
    `https://api.gymfit-api.com/v2/${endpoint}`,
    {
      headers: {
        "X-API-KEY": process.env.GYMFIT_API_KEY
      }
    }
  );

  const data = await response.json();

  res.status(200).json(data);
}