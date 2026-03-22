-- Row Level Security Policies

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- USERS
-- ============================================================
CREATE POLICY "Users can read own profile" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Teachers can read all users" ON public.users
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('teacher', 'admin'))
  );

-- ============================================================
-- COURSES (public read for published)
-- ============================================================
CREATE POLICY "Anyone can read published courses" ON public.courses
  FOR SELECT USING (is_published = true);

CREATE POLICY "Teachers can manage all courses" ON public.courses
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('teacher', 'admin'))
  );

-- ============================================================
-- LESSONS (access controlled by subscription)
-- ============================================================
CREATE POLICY "Students can read lessons by subscription" ON public.lessons
  FOR SELECT USING (
    is_published = true AND (
      -- Teacher access
      EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('teacher', 'admin'))
      OR
      -- Student access by tier
      EXISTS (
        SELECT 1 FROM public.users u
        JOIN public.courses c ON c.id = lessons.course_id
        WHERE u.id = auth.uid()
          AND u.subscription_status = 'active'
          AND (
            c.required_tier = 'explorer'
            OR (c.required_tier = 'guided' AND u.subscription_tier IN ('guided', 'vip'))
            OR (c.required_tier = 'vip' AND u.subscription_tier = 'vip')
          )
      )
    )
  );

CREATE POLICY "Teachers can manage lessons" ON public.lessons
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('teacher', 'admin'))
  );

-- ============================================================
-- LESSON PROGRESS
-- ============================================================
CREATE POLICY "Students can read own progress" ON public.lesson_progress
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Students can upsert own progress" ON public.lesson_progress
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Students can update own progress" ON public.lesson_progress
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Teachers can read all progress" ON public.lesson_progress
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('teacher', 'admin'))
  );

-- ============================================================
-- ASSIGNMENTS (read by subscribers)
-- ============================================================
CREATE POLICY "Subscribers can read assignments" ON public.assignments
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND subscription_status = 'active')
    OR EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('teacher', 'admin'))
  );

CREATE POLICY "Teachers can manage assignments" ON public.assignments
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('teacher', 'admin'))
  );

-- ============================================================
-- SUBMISSIONS
-- ============================================================
CREATE POLICY "Students can read own submissions" ON public.submissions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Students can create submissions" ON public.submissions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Teachers can read all submissions" ON public.submissions
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('teacher', 'admin'))
  );

CREATE POLICY "Teachers can update submissions" ON public.submissions
  FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('teacher', 'admin'))
  );

-- ============================================================
-- FEEDBACK
-- ============================================================
CREATE POLICY "Students can read feedback on own submissions" ON public.feedback
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.submissions s
      WHERE s.id = feedback.submission_id AND s.user_id = auth.uid()
    )
  );

CREATE POLICY "Teachers can manage feedback" ON public.feedback
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('teacher', 'admin'))
  );

-- ============================================================
-- BOOKINGS
-- ============================================================
CREATE POLICY "Students can read own bookings" ON public.bookings
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "VIP students can create bookings" ON public.bookings
  FOR INSERT WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM public.users WHERE id = auth.uid() AND subscription_tier = 'vip' AND subscription_status = 'active'
    )
  );

CREATE POLICY "Teachers can manage all bookings" ON public.bookings
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('teacher', 'admin'))
  );

-- ============================================================
-- BOOKING AVAILABILITY
-- ============================================================
CREATE POLICY "Anyone can read availability" ON public.booking_availability
  FOR SELECT USING (true);

CREATE POLICY "Teachers can manage availability" ON public.booking_availability
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('teacher', 'admin'))
  );

-- ============================================================
-- BADGES
-- ============================================================
CREATE POLICY "Anyone can read badges" ON public.badges
  FOR SELECT USING (true);

CREATE POLICY "Teachers can manage badges" ON public.badges
  FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role IN ('teacher', 'admin'))
  );

CREATE POLICY "Users can read own badges" ON public.user_badges
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "System can award badges" ON public.user_badges
  FOR INSERT WITH CHECK (true); -- Controlled by trigger
