// import axios from "axios";

// export const fetchJobsFromAPI = async (query: string) => {

//   try {

//     const response = await axios.get(
//       "https://jsearch.p.rapidapi.com/search",
//       {
//         params: {
//           query: query,
//           page: "1",
//           num_pages: "1",
//           country: "in"
//         },
//         headers: {
//           "X-RapidAPI-Key": process.env.RAPID_API_KEY,
//           "X-RapidAPI-Host": "jsearch.p.rapidapi.com"
//         }
//       }
//     );

//     return response.data.data;

//   } catch (error) {

//     console.error("Job API Error:", error);

//     return [];
//   }
// };
























import axios from "axios";

export const fetchJobsFromAPI = async (query: string) => {
  try {
    // ✅ fallback query (important)
    const finalQuery = query && query.trim().length > 0
      ? query
      : "react developer";

    const response = await axios.get(
      "https://jsearch.p.rapidapi.com/search",
      {
        params: {
          query: finalQuery,
          page: "1",
          num_pages: "1",
          country: "in",
        },
        headers: {
          "X-RapidAPI-Key": process.env.RAPID_API_KEY,
          "X-RapidAPI-Host": "jsearch.p.rapidapi.com",
        },
      }
    );

    // 🔥 DEBUG (very important)
    console.log("🔥 FULL API RESPONSE:", response.data);

    // ✅ SAFE CHECK (fix for your issue)
    if (
      response &&
      response.data &&
      Array.isArray(response.data.data)
    ) {
      return response.data.data;
    }

    console.log("⚠️ No jobs found in API response");
    return [];

  } catch (error: any) {
    console.error(
      "❌ Job API Error:",
      error?.response?.data || error.message
    );
    return [];
  }
};