const paragraphs = [
  'I am a Software Engineer specializing in distributed systems, backend architecture, and cloud-native engineering. I thrive in high-velocity, high-scale environments where performance, strict availability, and delivery speed directly drive business value.',
  'My engineering philosophy centers on extreme ownership, architectural pragmatism, and execution speed. Whether refactoring legacy microservices, designing real-time event streaming pipelines, planning zero-downtime framework migrations, or building full-stack serverless applications from scratch, I focus on shipping clean, resilient, and highly maintainable code.',
  'I am particularly interested in system design trade-offs, developer experience, and modernizing complex infrastructures without interrupting live operations.'
];

/** Word for word what LinkedIn says; the words light up as one reads on. */
export default function About() {
  return (
    <section
      id="about"
      aria-label="About"
      data-shape="sea"
      className="min-h-[125svh] pt-[20svh]"
    >
      <div className="wrap space-y-[0.75em] text-[clamp(1.45rem,2.9vw,2.6rem)] leading-[1.24] font-[560] tracking-[-0.022em] text-pretty">
        {paragraphs.map(paragraph => (
          <p key={paragraph} className="max-w-[26em]">
            {paragraph.split(' ').map((word, i) => (
              <span key={i} data-word>
                {i > 0 && ' '}
                {word}
              </span>
            ))}
          </p>
        ))}
      </div>
    </section>
  );
}
