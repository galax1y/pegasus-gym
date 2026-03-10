use tauri_plugin_sql::{Migration, MigrationKind};

mod commands;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    #[cfg(target_os = "linux")]
    {
        // Solves a Linux WebKit / Wayland issue
        std::env::set_var("WEBKIT_DISABLE_DMABUF_RENDERER", "1");
    }

    let migrations = vec![
        Migration {
            version: 1,
            description: "create exercise and workout tables and workout_exercises join table",
            sql: "
                CREATE TABLE IF NOT EXISTS exercises 
                (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    image TEXT NOT NULL,
                    image_type TEXT NOT NULL
                        CHECK (image_type IN ('image/png', 'image/webp', 'image/jpeg'))
                );
                CREATE TABLE IF NOT EXISTS workouts
                (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    title TEXT NOT NULL,
                    description TEXT
                );
                CREATE TABLE IF NOT EXISTS workout_exercises
                (
                    workout_id INT NOT NULL,
                    exercise_id INT NOT NULL,
                    position INT,

                    PRIMARY KEY(workout_id, exercise_id),

                    FOREIGN KEY(workout_id) REFERENCES workouts(id) ON DELETE CASCADE,
                    FOREIGN KEY(exercise_id) REFERENCES exercises(id) ON DELETE CASCADE
                );
            ",
            kind: MigrationKind::Up
        },
        Migration {
            version: 2,
            description: "create session table and session_exercises join table",
            sql: "
                CREATE TABLE IF NOT EXISTS sessions 
                (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    workout_id INT,
                    performed_at TEXT NOT NULL,
                    notes TEXT,

                    FOREIGN KEY (workout_id) REFERENCES workouts(id) ON DELETE CASCADE
                );

                CREATE TABLE IF NOT EXISTS session_exercises
                (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    session_id INT NOT NULL,
                    exercise_id INT NOT NULL,

                    position INT,
                    weight INT,
                    sets INT,
                    reps INT,
                    duration_minutes INT,
                    
                    FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE,
                    FOREIGN KEY (exercise_id) REFERENCES exercises(id) ON DELETE CASCADE,
                    UNIQUE(session_id, exercise_id)
                );
            ",
            kind: MigrationKind::Up,
        },
        Migration {
            version: 3,
            description: "create settings and check_ins tables",
            sql: "
                CREATE TABLE IF NOT EXISTS user_settings
                (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    goal_weight INT NOT NULL,
                    goal_daily_meals INT NOT NULL,
                    goal_weekly_workouts INT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS check_ins
                (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    date TEXT NOT NULL,
                    weight INT NOT NULL,
                    meal_count INT NOT NULL,
                    session_id INT,

                    FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
                );
            ",
            kind: MigrationKind::Up
        },
        Migration {
            version: 4,
            description: "seed workouts and exercises",
            sql: "
                INSERT INTO exercises (name, image, image_type) VALUES
                    ('Bench Press',            '', 'image/png'),
                    ('Incline Dumbbell Press', '', 'image/png'),
                    ('Cable Fly',              '', 'image/png'),
                    ('Overhead Press',         '', 'image/png'),
                    ('Lateral Raise',          '', 'image/png'),
                    ('Tricep Pushdown',        '', 'image/png'),
                    ('Skull Crushers',         '', 'image/png'),
                    ('Pull Up',                '', 'image/png'),
                    ('Barbell Row',            '', 'image/png'),
                    ('Cable Row',              '', 'image/png'),
                    ('Face Pull',              '', 'image/png'),
                    ('Bicep Curl',             '', 'image/png'),
                    ('Hammer Curl',            '', 'image/png'),
                    ('Squat',                  '', 'image/png'),
                    ('Romanian Deadlift',      '', 'image/png'),
                    ('Leg Press',              '', 'image/png'),
                    ('Leg Curl',               '', 'image/png'),
                    ('Leg Extension',          '', 'image/png'),
                    ('Calf Raise',             '', 'image/png'),
                    ('Plank',                  '', 'image/png');

                INSERT INTO workouts (title, description) VALUES
                    ('Push', 'Chest, shoulders and triceps'),
                    ('Pull', 'Back and biceps'),
                    ('Legs', 'Quads, hamstrings and calves');

                -- Push (workout_id = 1)
                INSERT INTO workout_exercises (workout_id, exercise_id, position) VALUES
                    (1, 1,  1),
                    (1, 2,  2),
                    (1, 3,  3),
                    (1, 4,  4),
                    (1, 5,  5),
                    (1, 6,  6),
                    (1, 7,  7);

                -- Pull (workout_id = 2)
                INSERT INTO workout_exercises (workout_id, exercise_id, position) VALUES
                    (2, 8,  1),
                    (2, 9,  2),
                    (2, 10, 3),
                    (2, 11, 4),
                    (2, 12, 5),
                    (2, 13, 6);

                -- Legs (workout_id = 3)
                INSERT INTO workout_exercises (workout_id, exercise_id, position) VALUES
                    (3, 14, 1),
                    (3, 15, 2),
                    (3, 16, 3),
                    (3, 17, 4),
                    (3, 18, 5),
                    (3, 19, 6);
            ",
            kind: MigrationKind::Up,
        },
    ];

    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(
            tauri_plugin_sql::Builder::default()
                .add_migrations("sqlite:pegasus_gym.db", migrations)
                .build()
        )
        .invoke_handler(tauri::generate_handler![commands::greet])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
