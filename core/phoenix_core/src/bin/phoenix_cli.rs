use clap::{Parser, Subcommand};
use phoenix_core::{rotate_pdf_core, split_pdf_core, merge_pdfs_core};
use std::fs;
use std::path::PathBuf;
use anyhow::Result;

#[derive(Parser)]
#[command(name = "phoenix-cli")]
#[command(about = "PDF manipulation tool", long_about = None)]
struct Cli {
    #[command(subcommand)]
    command: Commands,
}

#[derive(Subcommand)]
enum Commands {
    Merge {
        #[arg(short, long)]
        output: PathBuf,
        files: Vec<PathBuf>,
    },
    Split {
        input: PathBuf,
        #[arg(short, long)]
        output_dir: PathBuf,
        split_at: usize,
    },
    Rotate {
        input: PathBuf,
        output: PathBuf,
        degrees: i32,
    },
}

fn main() -> Result<()> {
    let cli = Cli::parse();

    match &cli.command {
        Commands::Merge { output, files } => {
            let mut buffers = Vec::new();
            for f in files {
                buffers.push(fs::read(f)?);
            }
            let merged = merge_pdfs_core(&buffers)?;
            fs::write(output, merged)?;
            println!("Merged {} files to {:?}", files.len(), output);
        }
        Commands::Split { input, output_dir, split_at } => {
            let data = fs::read(input)?;
            let (part1, part2) = split_pdf_core(&data, *split_at)?;
            
            fs::create_dir_all(output_dir)?;
            fs::write(output_dir.join("part1.pdf"), part1)?;
            fs::write(output_dir.join("part2.pdf"), part2)?;
            println!("Split {:?} at page {} into part1.pdf and part2.pdf", input, split_at);
        }
        Commands::Rotate { input, output, degrees } => {
            let data = fs::read(input)?;
            let rotated = rotate_pdf_core(&data, *degrees)?;
            fs::write(output, rotated)?;
            println!("Rotated {:?} by {} degrees to {:?}", input, degrees, output);
        }
    }
    Ok(())
}
