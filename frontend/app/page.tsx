"use client";

import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  CssBaseline,
  Divider,
  Grid,
  LinearProgress,
  MenuItem,
  Paper,
  Stack,
  TextField,
  ThemeProvider,
  Typography,
} from "@mui/material";
import { theme } from "./theme";

type ResumeAnalysis = {
  file_name: string;
  summary: string;
  skills: string[];
  resume_text_preview: string;
};

type ScoreResult = {
  score: number;
  feedback: string;
  strengths: string[];
  improvements: string[];
};

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function Home() {
  const [role, setRole] = useState("Software Developer Intern");
  const [roundType, setRoundType] = useState("technical");
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [questions, setQuestions] = useState<string[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [score, setScore] = useState<ScoreResult | null>(null);
  const [loading, setLoading] = useState("");
  const [error, setError] = useState("");
  const [aiMessage, setAiMessage] = useState("");

  const hasAnswers = useMemo(() => answers.some((answer) => answer.trim()), [answers]);

  async function testGemini() {
    setError("");
    setAiMessage("");
    setLoading("ai");

    try {
      const response = await fetch(`${apiUrl}/ai/test`);
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(data?.detail || "Gemini test failed.");
      }

      setAiMessage(data.message || "Gemini connected");
    } catch (testError) {
      setError(testError instanceof Error ? testError.message : "Gemini test failed.");
    } finally {
      setLoading("");
    }
  }

  async function uploadResume(file: File) {
    setError("");
    setLoading("resume");
    setScore(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(`${apiUrl}/resume/analyze`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.detail || "Resume upload failed. Try a PDF or DOCX file.");
      }

      const data = (await response.json()) as ResumeAnalysis;
      setAnalysis(data);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Something went wrong.");
    } finally {
      setLoading("");
    }
  }

  async function generateInterviewQuestions() {
    setError("");
    setLoading("questions");
    setScore(null);

    try {
      const response = await fetch(`${apiUrl}/interview/questions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          round_type: roundType,
          skills: analysis?.skills || [],
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.detail || "Could not generate questions.");
      }

      const data = (await response.json()) as { questions: string[] };
      setQuestions(data.questions);
      setAnswers(data.questions.map(() => ""));
    } catch (questionError) {
      setError(questionError instanceof Error ? questionError.message : "Something went wrong.");
    } finally {
      setLoading("");
    }
  }

  async function scoreInterview() {
    setError("");
    setLoading("score");

    try {
      const response = await fetch(`${apiUrl}/interview/score`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role,
          answers: answers.filter((answer) => answer.trim()),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.detail || "Could not score interview.");
      }

      const data = (await response.json()) as ScoreResult;
      setScore(data);
    } catch (scoreError) {
      setError(scoreError instanceof Error ? scoreError.message : "Something went wrong.");
    } finally {
      setLoading("");
    }
  }

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: "100vh", bgcolor: "background.default", py: 4 }}>
        <Container maxWidth="lg">
          <Stack spacing={3}>
            <Paper sx={{ p: { xs: 2, md: 3 } }}>
              <Stack spacing={2}>
                <Box>
                  <Typography variant="h1">PrepWise AI</Typography>
                  <Typography color="text.secondary">
                    Resume analyzer and interview practice app for students.
                  </Typography>
                </Box>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ sm: "center" }}>
                  <Button
                    variant="outlined"
                    onClick={testGemini}
                    disabled={loading === "ai"}
                    startIcon={loading === "ai" ? <CircularProgress size={18} /> : undefined}
                  >
                    Test Gemini
                  </Button>
                  {aiMessage && <Alert severity="success">{aiMessage}</Alert>}
                </Stack>
              </Stack>
            </Paper>

            {error && <Alert severity="error">{error}</Alert>}

            <Grid container spacing={3}>
              <Grid item xs={12} md={5}>
                <Paper sx={{ p: 3, height: "100%" }}>
                  <Stack spacing={2}>
                    <Typography variant="h2">1. Upload Resume</Typography>
                    <Button
                      component="label"
                      variant="contained"
                      startIcon={loading === "resume" ? <CircularProgress size={18} /> : undefined}
                    >
                      Choose PDF or DOCX
                      <input
                        hidden
                        type="file"
                        accept=".pdf,.docx"
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          if (file) uploadResume(file);
                        }}
                      />
                    </Button>

                    {analysis && (
                      <Stack spacing={2}>
                        <Alert severity="success">Analyzed {analysis.file_name}</Alert>
                        <Typography fontWeight={700}>Skills found</Typography>
                        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                          {analysis.skills.length ? (
                            analysis.skills.map((skill) => <Chip key={skill} label={skill} />)
                          ) : (
                            <Typography color="text.secondary">No common skills found yet.</Typography>
                          )}
                        </Box>
                        <Divider />
                        <Typography fontWeight={700}>AI summary</Typography>
                        <Typography color="text.secondary">{analysis.summary}</Typography>
                      </Stack>
                    )}
                  </Stack>
                </Paper>
              </Grid>

              <Grid item xs={12} md={7}>
                <Paper sx={{ p: 3 }}>
                  <Stack spacing={2}>
                    <Typography variant="h2">2. Generate Questions</Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={12} md={7}>
                        <TextField
                          fullWidth
                          label="Target role"
                          value={role}
                          onChange={(event) => setRole(event.target.value)}
                        />
                      </Grid>
                      <Grid item xs={12} md={5}>
                        <TextField
                          select
                          fullWidth
                          label="Round"
                          value={roundType}
                          onChange={(event) => setRoundType(event.target.value)}
                        >
                          <MenuItem value="technical">Technical</MenuItem>
                          <MenuItem value="hr">HR</MenuItem>
                        </TextField>
                      </Grid>
                    </Grid>
                    <Button
                      variant="contained"
                      color="secondary"
                      startIcon={loading === "questions" ? <CircularProgress size={18} /> : undefined}
                      onClick={generateInterviewQuestions}
                    >
                      Generate Questions
                    </Button>
                  </Stack>
                </Paper>

                {questions.length > 0 && (
                  <Paper sx={{ p: 3, mt: 3 }}>
                    <Stack spacing={2}>
                      <Typography variant="h2">3. Mock Interview</Typography>
                      {questions.map((question, index) => (
                        <TextField
                          key={question}
                          fullWidth
                          multiline
                          minRows={3}
                          label={`Q${index + 1}. ${question}`}
                          value={answers[index] || ""}
                          onChange={(event) => {
                            const nextAnswers = [...answers];
                            nextAnswers[index] = event.target.value;
                            setAnswers(nextAnswers);
                          }}
                        />
                      ))}
                      <Button
                        variant="contained"
                        startIcon={loading === "score" ? <CircularProgress size={18} /> : undefined}
                        disabled={!hasAnswers}
                        onClick={scoreInterview}
                      >
                        Score Interview
                      </Button>
                    </Stack>
                  </Paper>
                )}

                {score && (
                  <Paper sx={{ p: 3, mt: 3 }}>
                    <Stack spacing={2}>
                      <Typography variant="h2">Feedback</Typography>
                      <Box>
                        <Typography fontWeight={700}>Score: {score.score}/100</Typography>
                        <LinearProgress
                          variant="determinate"
                          value={score.score}
                          sx={{ mt: 1, height: 10, borderRadius: 1 }}
                        />
                      </Box>
                      <Typography color="text.secondary">{score.feedback}</Typography>
                      <Grid container spacing={2}>
                        <Grid item xs={12} md={6}>
                          <Typography fontWeight={700}>Strengths</Typography>
                          {score.strengths.map((item) => (
                            <Typography key={item} color="text.secondary">
                              - {item}
                            </Typography>
                          ))}
                        </Grid>
                        <Grid item xs={12} md={6}>
                          <Typography fontWeight={700}>Improve</Typography>
                          {score.improvements.map((item) => (
                            <Typography key={item} color="text.secondary">
                              - {item}
                            </Typography>
                          ))}
                        </Grid>
                      </Grid>
                    </Stack>
                  </Paper>
                )}
              </Grid>
            </Grid>
          </Stack>
        </Container>
      </Box>
    </ThemeProvider>
  );
}
