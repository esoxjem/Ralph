use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;
use std::process::Command;
use tauri::Manager;

// Data structures
#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Story {
    pub id: String,
    pub title: String,
    pub description: String,
    #[serde(rename = "acceptanceCriteria")]
    pub acceptance_criteria: Vec<String>,
    pub priority: u32,
    pub passes: bool,
    #[serde(rename = "estimatedComplexity")]
    pub estimated_complexity: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct PRD {
    pub id: String,
    pub name: String,
    pub description: String,
    #[serde(rename = "branchName")]
    pub branch_name: String,
    pub stories: Vec<Story>,
    #[serde(rename = "createdAt")]
    pub created_at: String,
    #[serde(rename = "updatedAt")]
    pub updated_at: String,
    pub tool: String,
    #[serde(rename = "maxIterations")]
    pub max_iterations: u32,
    #[serde(rename = "completionPromise")]
    pub completion_promise: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct LoopConfig {
    pub project_path: String,
    pub prd: PRD,
    pub tool: String,
    pub max_iterations: u32,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct LoopOutput {
    pub iteration: u32,
    pub story_id: String,
    pub status: String,
    pub message: String,
}

// Tauri commands
#[tauri::command]
fn read_file(path: String) -> Result<String, String> {
    fs::read_to_string(&path).map_err(|e| format!("Failed to read file: {}", e))
}

#[tauri::command]
fn write_file(path: String, content: String) -> Result<(), String> {
    fs::write(&path, content).map_err(|e| format!("Failed to write file: {}", e))
}

#[tauri::command]
fn file_exists(path: String) -> bool {
    PathBuf::from(&path).exists()
}

#[tauri::command]
fn create_directory(path: String) -> Result<(), String> {
    fs::create_dir_all(&path).map_err(|e| format!("Failed to create directory: {}", e))
}

#[tauri::command]
fn list_directory(path: String) -> Result<Vec<String>, String> {
    let entries = fs::read_dir(&path).map_err(|e| format!("Failed to read directory: {}", e))?;

    let mut files = Vec::new();
    for entry in entries {
        if let Ok(entry) = entry {
            if let Some(name) = entry.file_name().to_str() {
                files.push(name.to_string());
            }
        }
    }
    Ok(files)
}

#[tauri::command]
fn save_prd_file(project_path: String, prd: PRD) -> Result<(), String> {
    let prd_dir = PathBuf::from(&project_path).join(".ralph");
    fs::create_dir_all(&prd_dir).map_err(|e| format!("Failed to create .ralph directory: {}", e))?;

    let prd_path = prd_dir.join("prd.json");
    let content = serde_json::to_string_pretty(&prd)
        .map_err(|e| format!("Failed to serialize PRD: {}", e))?;

    fs::write(&prd_path, content).map_err(|e| format!("Failed to write PRD file: {}", e))?;
    Ok(())
}

#[tauri::command]
fn load_prd_file(project_path: String) -> Result<Option<PRD>, String> {
    let prd_path = PathBuf::from(&project_path).join(".ralph").join("prd.json");

    if !prd_path.exists() {
        return Ok(None);
    }

    let content =
        fs::read_to_string(&prd_path).map_err(|e| format!("Failed to read PRD file: {}", e))?;

    let prd: PRD =
        serde_json::from_str(&content).map_err(|e| format!("Failed to parse PRD: {}", e))?;

    Ok(Some(prd))
}

#[tauri::command]
fn append_progress(project_path: String, message: String) -> Result<(), String> {
    let progress_path = PathBuf::from(&project_path)
        .join(".ralph")
        .join("progress.txt");

    let timestamp = chrono::Local::now().format("%Y-%m-%d %H:%M:%S").to_string();
    let entry = format!("[{}] {}\n", timestamp, message);

    let mut content = fs::read_to_string(&progress_path).unwrap_or_default();
    content.push_str(&entry);

    fs::write(&progress_path, content).map_err(|e| format!("Failed to write progress: {}", e))?;
    Ok(())
}

#[tauri::command]
fn read_progress(project_path: String) -> Result<String, String> {
    let progress_path = PathBuf::from(&project_path)
        .join(".ralph")
        .join("progress.txt");

    if !progress_path.exists() {
        return Ok(String::new());
    }

    fs::read_to_string(&progress_path).map_err(|e| format!("Failed to read progress: {}", e))
}

#[tauri::command]
fn generate_prompt_md(prd: PRD, current_story: Option<Story>) -> String {
    let mut prompt = String::new();

    prompt.push_str(&format!("# {}\n\n", prd.name));
    prompt.push_str(&format!("{}\n\n", prd.description));

    prompt.push_str("## User Stories\n\n");
    for story in &prd.stories {
        let status = if story.passes { "[x]" } else { "[ ]" };
        prompt.push_str(&format!(
            "{} **{}** (Priority: {}, Complexity: {})\n",
            status, story.title, story.priority, story.estimated_complexity
        ));
        if !story.description.is_empty() {
            prompt.push_str(&format!("   {}\n", story.description));
        }
        if !story.acceptance_criteria.is_empty() {
            prompt.push_str("   Acceptance Criteria:\n");
            for criterion in &story.acceptance_criteria {
                prompt.push_str(&format!("   - {}\n", criterion));
            }
        }
        prompt.push('\n');
    }

    if let Some(story) = current_story {
        prompt.push_str(&format!("\n## Current Task\n\n"));
        prompt.push_str(&format!("Focus on implementing: **{}**\n\n", story.title));
        prompt.push_str(&format!("{}\n\n", story.description));
        if !story.acceptance_criteria.is_empty() {
            prompt.push_str("### Acceptance Criteria\n\n");
            for criterion in &story.acceptance_criteria {
                prompt.push_str(&format!("- {}\n", criterion));
            }
        }
    }

    prompt.push_str(&format!(
        "\n## Completion\n\nWhen the current task is complete and all acceptance criteria are met, output: `<promise>{}</promise>`\n",
        prd.completion_promise
    ));

    prompt
}

#[tauri::command]
fn git_status(project_path: String) -> Result<String, String> {
    let output = Command::new("git")
        .args(["status", "--short"])
        .current_dir(&project_path)
        .output()
        .map_err(|e| format!("Failed to run git status: {}", e))?;

    String::from_utf8(output.stdout).map_err(|e| format!("Failed to parse git output: {}", e))
}

#[tauri::command]
fn git_commit(project_path: String, message: String) -> Result<String, String> {
    // Stage all changes
    Command::new("git")
        .args(["add", "."])
        .current_dir(&project_path)
        .output()
        .map_err(|e| format!("Failed to stage changes: {}", e))?;

    // Commit
    let output = Command::new("git")
        .args(["commit", "-m", &message])
        .current_dir(&project_path)
        .output()
        .map_err(|e| format!("Failed to commit: {}", e))?;

    String::from_utf8(output.stdout).map_err(|e| format!("Failed to parse git output: {}", e))
}

#[tauri::command]
fn git_create_branch(project_path: String, branch_name: String) -> Result<String, String> {
    let output = Command::new("git")
        .args(["checkout", "-b", &branch_name])
        .current_dir(&project_path)
        .output()
        .map_err(|e| format!("Failed to create branch: {}", e))?;

    if output.status.success() {
        Ok(format!("Created branch: {}", branch_name))
    } else {
        // Branch might already exist, try to switch to it
        let switch_output = Command::new("git")
            .args(["checkout", &branch_name])
            .current_dir(&project_path)
            .output()
            .map_err(|e| format!("Failed to switch branch: {}", e))?;

        if switch_output.status.success() {
            Ok(format!("Switched to branch: {}", branch_name))
        } else {
            Err(format!(
                "Failed to create or switch to branch: {}",
                String::from_utf8_lossy(&output.stderr)
            ))
        }
    }
}

#[tauri::command]
fn check_tool_installed(tool: String) -> bool {
    let result = Command::new("which").arg(&tool).output();

    match result {
        Ok(output) => output.status.success(),
        Err(_) => false,
    }
}

#[tauri::command]
fn get_home_dir() -> Result<String, String> {
    dirs::home_dir()
        .map(|p| p.to_string_lossy().to_string())
        .ok_or_else(|| "Could not determine home directory".to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            read_file,
            write_file,
            file_exists,
            create_directory,
            list_directory,
            save_prd_file,
            load_prd_file,
            append_progress,
            read_progress,
            generate_prompt_md,
            git_status,
            git_commit,
            git_create_branch,
            check_tool_installed,
            get_home_dir,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
