-- Seed: Badges
INSERT INTO public.badges (name, description, requirement_type, requirement_value) VALUES
  ('Level 1 畢業生', '完成所有 Level 1 課程', 'level_complete', '{"level": 1}'),
  ('Level 2 畢業生', '完成所有 Level 2 課程', 'level_complete', '{"level": 2}'),
  ('Level 3 畢業生', '完成所有 Level 3 課程', 'level_complete', '{"level": 3}'),
  ('Level 4 畢業生', '完成所有 Level 4 課程', 'level_complete', '{"level": 4}'),
  ('Level 5 大師', '完成所有 Level 5 課程', 'level_complete', '{"level": 5}'),
  ('初次提交', '第一次提交練習影片', 'submission_count', '{"count": 1}'),
  ('積極學員', '累計提交 10 次練習影片', 'submission_count', '{"count": 10}'),
  ('鋼琴達人', '累計提交 50 次練習影片', 'submission_count', '{"count": 50}');

-- Seed: Sample course structure
INSERT INTO public.courses (title, slug, description, level, sort_order, required_tier, is_published) VALUES
  ('鋼琴入門基礎', 'piano-basics', '從零開始學習鋼琴，包含基本姿勢、手型、樂理基礎。', 1, 1, 'explorer', true),
  ('五聲音階與簡單旋律', 'pentatonic-melody', '學習五聲音階，彈奏第一首完整曲子。', 1, 2, 'explorer', true),
  ('大調音階與基礎和弦', 'major-scales', '掌握 C、G、F 大調音階和基礎三和弦。', 2, 1, 'explorer', true),
  ('伴奏技巧入門', 'accompaniment-basics', '學習左手伴奏型態，右手旋律與左手配合。', 2, 2, 'guided', true),
  ('複調音樂與聲部獨立性', 'polyphony', '巴赫創意曲風格，訓練雙手獨立性。', 3, 1, 'guided', true),
  ('古典奏鳴曲分析', 'classical-sonata', '分析海頓、莫扎特奏鳴曲，學習曲式結構。', 3, 2, 'guided', true),
  ('浪漫派表達技巧', 'romantic-expression', '蕭邦夜曲風格，音色控制與表情詮釋。', 4, 1, 'guided', true),
  ('現代音樂風格', 'modern-styles', '爵士和弦、流行鋼琴編曲技巧。', 4, 2, 'vip', true),
  ('演奏級技巧訓練', 'advanced-technique', '章節練習、高難度技巧、演奏準備。', 5, 1, 'vip', true),
  ('舞台演奏心理學', 'performance-psychology', '克服舞台恐懼，準備正式演奏。', 5, 2, 'vip', true);
