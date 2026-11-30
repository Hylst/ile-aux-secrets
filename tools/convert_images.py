#!/usr/bin/env python3
"""
Script de conversion d'images pour "L'Ile aux Secrets"
=====================================================

Convertit toutes les images PNG/JPG d'un dossier source en WebP (qualite 80),
renomme en snake_case et genere un manifeste JSON.

Usage:
    python convert_images.py [--input RAW_IMAGES_DIR] [--output OUTPUT_DIR] [--quality 80]

Exemples:
    python convert_images.py
    python convert_images.py --input ./raw_images --output ./public/assets/images --quality 85

Dependencies:
    pip install Pillow
"""

import os
import re
import json
import argparse
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    print("Erreur: La librairie Pillow est requise.")
    print("Installez-la avec: pip install Pillow")
    exit(1)


def to_snake_case(name: str) -> str:
    """Convertit un nom de fichier en snake_case."""
    # Retirer l'extension
    name = Path(name).stem
    # Remplacer les espaces, tirets, et caracteres speciaux
    name = re.sub(r'[^a-zA-Z0-9]', '_', name)
    # Convertir camelCase en snake_case
    name = re.sub(r'([A-Z]+)([A-Z][a-z])', r'\1_\2', name)
    name = re.sub(r'([a-z\d])([A-Z])', r'\1_\2', name)
    # Mettre en minuscules
    name = name.lower()
    # Supprimer les underscores multiples
    name = re.sub(r'_+', '_', name)
    # Supprimer les underscores en debut/fin
    name = name.strip('_')
    return name


def convert_image(input_path: str, output_path: str, quality: int = 80) -> bool:
    """Convertit une image en WebP avec la qualite specifiee."""
    try:
        with Image.open(input_path) as img:
            # Convertir en RGB si necessaire (pour les PNG avec transparence)
            if img.mode in ('RGBA', 'LA'):
                # Creer un fond blanc pour les images avec transparence
                background = Image.new('RGBA', img.size, (255, 255, 255, 255))
                background.paste(img, mask=img.split()[-1])
                img = background.convert('RGB')
            elif img.mode != 'RGB':
                img = img.convert('RGB')

            img.save(output_path, 'WebP', quality=quality, method=4)
            return True
    except Exception as e:
        print(f"  Erreur lors de la conversion de {input_path}: {e}")
        return False


def process_directory(input_dir: str, output_dir: str, quality: int = 80) -> dict:
    """
    Parcourt recursivement le dossier d'entree et convertit les images.
    Retourne un manifeste des fichiers convertis.
    """
    manifest = {
        "version": "1.0.0",
        "quality": quality,
        "images": []
    }

    supported_extensions = {'.png', '.jpg', '.jpeg', '.bmp', '.tiff', '.gif'}
    input_path = Path(input_dir)
    output_path = Path(output_dir)

    if not input_path.exists():
        print(f"Erreur: Le dossier d'entree '{input_dir}' n'existe pas.")
        return manifest

    # Creer le dossier de sortie
    output_path.mkdir(parents=True, exist_ok=True)

    # Compteurs
    total = 0
    converted = 0
    errors = 0

    print(f"\nConversion des images de '{input_dir}' vers '{output_dir}'")
    print(f"Qualite WebP: {quality}")
    print("-" * 60)

    for root, dirs, files in os.walk(input_dir):
        for filename in sorted(files):
            ext = Path(filename).suffix.lower()
            if ext not in supported_extensions:
                continue

            total += 1
            input_file = os.path.join(root, filename)

            # Calculer le chemin relatif et le sous-dossier
            rel_path = os.path.relpath(root, input_dir)
            sub_dir = "" if rel_path == "." else rel_path

            # Convertir le nom en snake_case
            snake_name = to_snake_case(filename) + ".webp"

            # Creer le sous-dossier de sortie
            if sub_dir:
                out_subdir = output_path / sub_dir
                out_subdir.mkdir(parents=True, exist_ok=True)
                output_file = out_subdir / snake_name
            else:
                output_file = output_path / snake_name

            # Convertir
            print(f"  {filename} -> {snake_name}", end=" ... ")
            if convert_image(input_file, str(output_file), quality):
                converted += 1
                original_size = os.path.getsize(input_file)
                new_size = os.path.getsize(output_file)
                ratio = (1 - new_size / original_size) * 100 if original_size > 0 else 0

                print(f"OK ({ratio:.1f}% de reduction)")

                manifest["images"].append({
                    "original": filename,
                    "converted": snake_name,
                    "subfolder": sub_dir,
                    "original_size": original_size,
                    "converted_size": new_size,
                    "reduction_percent": round(ratio, 1)
                })
            else:
                errors += 1
                print("ERREUR")

    print("-" * 60)
    print(f"Total: {total} images trouvees, {converted} converties, {errors} erreurs")

    return manifest


def main():
    parser = argparse.ArgumentParser(
        description="Convertit les images PNG/JPG en WebP pour L'Ile aux Secrets"
    )
    parser.add_argument(
        "--input", "-i",
        default="./raw_images",
        help="Dossier contenant les images source (defaut: ./raw_images)"
    )
    parser.add_argument(
        "--output", "-o",
        default="./public/assets/images",
        help="Dossier de sortie pour les images WebP (defaut: ./public/assets/images)"
    )
    parser.add_argument(
        "--quality", "-q",
        type=int,
        default=80,
        help="Qualite WebP de 1 a 100 (defaut: 80)"
    )
    parser.add_argument(
        "--manifest", "-m",
        default="./assets_manifest.json",
        help="Chemin du fichier manifeste JSON (defaut: ./assets_manifest.json)"
    )

    args = parser.parse_args()

    # Valider la qualite
    if not 1 <= args.quality <= 100:
        print("Erreur: La qualite doit etre entre 1 et 100")
        exit(1)

    # Traiter les images
    manifest = process_directory(args.input, args.output, args.quality)

    # Sauvegarder le manifeste
    manifest_path = Path(args.manifest)
    manifest_path.parent.mkdir(parents=True, exist_ok=True)
    with open(manifest_path, 'w', encoding='utf-8') as f:
        json.dump(manifest, f, indent=2, ensure_ascii=False)

    print(f"\nManifeste sauvegarde dans '{args.manifest}'")
    print("Conversion terminee !")


if __name__ == "__main__":
    main()
