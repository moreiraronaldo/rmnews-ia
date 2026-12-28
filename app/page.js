const names = ["Ronaldo", "Rita", "Mirian", "Angela", "Helena", "Sun Hee"];

export default function Home() {
  return (
    <ul>
      {names.map((name) => (
        <li key={name}>{name}</li>
      ))}
    </ul>
  );
}
