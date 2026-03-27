INSERT INTO users (user_id, username, display_name, role) VALUES
  (1, 'avery', 'Avery', 'admin'),
  (2, 'iris', 'Iris', 'writer'),
  (3, 'lin', 'Lin', 'artist'),
  (4, 'mika', 'Mika', 'editor')
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO projects (project_id, title, style_config, admin_id) VALUES
  (
    1,
    'Ashen City: Episode 01',
    '{
      "palette": "Amber dusk + ink black",
      "environment": "Neo-noir industrial city",
      "tone": "Melancholic, tense, cinematic",
      "ratio": "16:9"
    }'::jsonb,
    1
  )
ON CONFLICT (project_id) DO NOTHING;

INSERT INTO scenes (
  scene_id,
  project_id,
  scene_order,
  title,
  status,
  script_text,
  visual_prompt,
  image_url,
  seed_value,
  video_url,
  current_assignee_id,
  video_preset,
  audio_mode,
  locked
) VALUES
  (
    101,
    1,
    1,
    'Rooftop Arrival',
    'script_done',
    'The heroine lands on a rain-slick rooftop and spots the enemy convoy below.',
    'Cinematic rooftop at dusk, female lead in charcoal trench coat, amber neon haze, industrial skyline, manga realism.',
    NULL,
    4012291,
    NULL,
    3,
    'Slow drift + coat flutter',
    'Upload voiceover + rain bed',
    FALSE
  ),
  (
    102,
    1,
    2,
    'Convoy Intercept',
    'image_done',
    'She leaps between cargo vehicles while drone lights sweep the alley.',
    'Dynamic chase frame, convoy with armored vans, overhead drones, stylized debris, high contrast comic action.',
    'https://example.com/scene-02.png',
    9930142,
    NULL,
    4,
    'Forward momentum + handheld shake',
    'AI TTS temp dialogue',
    FALSE
  ),
  (
    103,
    1,
    3,
    'Control Room Reveal',
    'todo',
    'Inside the control room, the antagonist reroutes every camera to frame her as bait.',
    'Interior command center, glass reflections, villain in silhouette, holographic city map.',
    NULL,
    NULL,
    NULL,
    2,
    'Minimal parallax + screen flicker',
    'Awaiting script lock',
    FALSE
  ),
  (
    104,
    1,
    4,
    'First Cut Approval',
    'video_done',
    'The heroine smiles once, realizing the trap before the screen cuts to black.',
    'Extreme close-up portrait, rain droplets, manga shading, emotional pause before blackout.',
    'https://example.com/scene-04.png',
    8812004,
    'https://example.com/scene-04.mp4',
    1,
    '2.5D push-in + black fade',
    'Final dubbed audio',
    FALSE
  )
ON CONFLICT (scene_id) DO NOTHING;

INSERT INTO assets (asset_id, project_id, asset_type, name, metadata) VALUES
  (
    1,
    1,
    'character',
    'Lead / A-01',
    '{
      "summary": "Primary heroine continuity card",
      "tokens": ["ashen-lead", "charcoal-coat", "amber-rim", "lora:lead_v2"]
    }'::jsonb
  ),
  (
    2,
    1,
    'background',
    'Rain Alley Pack',
    '{
      "summary": "Shared alley continuity pack",
      "tokens": ["wet-concrete", "neon-signage", "steam-vents", "bg:alley_pack"]
    }'::jsonb
  )
ON CONFLICT (asset_id) DO NOTHING;

INSERT INTO scene_events (
  event_id,
  scene_id,
  actor_user_id,
  from_status,
  to_status,
  event_type,
  payload,
  created_at
) VALUES
  (
    1,
    101,
    2,
    'todo',
    'script_done',
    'scene.script_ready',
    '{"note":"Writer finished first pass."}'::jsonb,
    '2026-03-27T09:00:00.000Z'
  )
ON CONFLICT (event_id) DO NOTHING;
