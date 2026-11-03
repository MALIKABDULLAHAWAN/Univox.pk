# 05 — AI Review of Comments

Source: UniVox PK Project Plan.md → "AI review of comments"

Every comment passes an automated check before it is shown. **The AI screens; it does not decide what is true.**

## What it looks for

Insults and abuse, personal attacks, comments about appearance, religion, gender or family, harassment or misconduct allegations, phone numbers and other personal details, spam, text copied from elsewhere, and off-topic content.

## Three outcomes

1. **Publish** when clean
2. **Return to the author** with a suggestion to rephrase when it is only rude
3. **Hold for a human moderator** when borderline or accusing someone of misconduct, bribery or plagiarism

Nothing is deleted silently.

## Humans decide

Every removal and every misconduct allegation. The author can appeal and gets a written reason.

## Languages

Students write in Urdu, English, Roman Urdu and Punjabi, often mixed in one sentence.

- Test the screening on a labelled sample in each
- Track wrong decisions per language
- Send low-confidence cases to humans

## Audit log

Store the original text, the AI decision and reason, any human override and the time — using the same hashing as reviews.

## Privacy

Send only the comment text to the AI service, never the reviewer's identity. Choose a provider whose terms do not use customer text for training.

## Summaries

Once a course has 5 or more reviews, an AI-written summary of common themes can be shown — clearly labelled as AI-generated and linking to the comments it comes from.
